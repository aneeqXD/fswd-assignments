const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createStore } = require('./store');
const v = require('./validate');
const auth = require('./auth');

const STATIC_FILES = {
  '/': ['index.html', 'text/html'],
  '/index.html': ['index.html', 'text/html'],
  '/cart.html': ['cart.html', 'text/html'],
  '/checkout.html': ['checkout.html', 'text/html'],
  '/login.html': ['login.html', 'text/html'],
  '/signup.html': ['signup.html', 'text/html'],
  '/js/app.js': ['js/app.js', 'text/javascript'],
  '/js/art.js': ['js/art.js', 'text/javascript'],
  '/js/home.js': ['js/home.js', 'text/javascript'],
  '/css/style.css': ['css/style.css', 'text/css'],
};

async function readJson(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    throw new v.HttpError(415, 'Content-Type must be application/json');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw new v.HttpError(413, 'Request body must not exceed 64 KiB');
    chunks.push(chunk);
  }
  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new v.HttpError(400, 'Invalid JSON');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new v.HttpError(400, 'A JSON object is required');
  }
  return body;
}

function find(records, id, label) {
  const record = records.find((item) => item.id === id);
  if (!record) throw new v.HttpError(404, `${label} not found`);
  return record;
}

function cartSummary(data, cart) {
  const items = cart.items.map((item) => ({ ...item, product: find(data.products, item.id, 'Product') }));
  const cents = items.reduce((sum, item) => sum + Math.round(item.product.price * 100) * item.qty, 0);
  const subtotal = cents / 100;
  const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 250;
  return { items, count: items.reduce((sum, item) => sum + item.qty, 0), subtotal, shipping, total: (cents + shipping * 100) / 100 };
}

function reviewView(data, review, session) {
  const { owner, userId, ...visible } = review;
  return {
    ...visible,
    product: find(data.products, review.productId, 'Product').name,
    canEdit: Boolean(session && (userId ? userId === session.userId : owner === session.id)),
  };
}

function createApp(options = {}) {
  const store = createStore(options.file || path.join(__dirname, 'data', 'store.json'));
  const adminToken = options.adminToken ?? process.env.ADMIN_TOKEN ?? '';

  // Guest carts and reviews also get a persistent, HttpOnly session cookie.
  async function withSession(req, res, change) {
    const result = await store.edit((data) => {
      let session = auth.sessionFor(data, req);
      let token;
      if (!session) ({ session, token } = auth.newSession(data));
      return { value: change(data, session), token };
    });
    if (result.token) auth.setSessionCookie(res, result.token);
    return result.value;
  }

  return http.createServer(async (req, res) => {
    const send = (status, value, headers = {}) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        ...headers,
      });
      res.end(value === undefined ? undefined : JSON.stringify(value));
    };
    const methods = (...allowed) => {
      if (!allowed.includes(req.method)) {
        res.setHeader('Allow', allowed.join(', '));
        throw new v.HttpError(405, 'Method not allowed');
      }
    };

    try {
      const url = new URL(req.url, 'http://localhost');
      const route = url.pathname.replace(/\/$/, '') || '/';

      // Only explicitly listed public assets are served; data and source stay private.
      if (!route.startsWith('/api')) {
        const asset = STATIC_FILES[route];
        if (!asset) throw new v.HttpError(404, 'Not found');
        methods('GET', 'HEAD');
        const content = await fs.readFile(path.join(__dirname, asset[0]));
        res.writeHead(200, {
          'Content-Type': `${asset[1]}; charset=utf-8`,
          'Content-Length': content.length,
          'X-Content-Type-Options': 'nosniff',
        });
        return res.end(req.method === 'HEAD' ? undefined : content);
      }

      // API clients can omit Origin. Browser writes must come from this store.
      if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin
          && req.headers.origin !== `http://${req.headers.host}`) {
        throw new v.HttpError(403, 'Cross-origin writes are not allowed');
      }

      if (route === '/api/health') {
        methods('GET');
        await store.read();
        return send(200, { status: 'ok' });
      }

      if (route === '/api/categories') {
        methods('GET');
        const data = await store.read();
        return send(200, [...new Set(data.products.map((item) => item.category))]);
      }

      const products = /^\/api\/products(?:\/([^/]+))?$/.exec(route);
      if (products) {
        const id = products[1] === undefined ? null : v.id(products[1]);
        methods(...(id === null ? ['GET', 'POST'] : ['GET', 'PUT', 'PATCH', 'DELETE']));
        if (req.method === 'GET') {
          const data = await store.read();
          if (id !== null) return send(200, find(data.products, id, 'Product'));
          const category = url.searchParams.get('category');
          const search = (url.searchParams.get('q') || '').toLowerCase();
          return send(200, data.products.filter((item) => (!category || category === 'All' || item.category === category)
            && item.name.toLowerCase().includes(search)));
        }
        auth.requireAdmin(req, adminToken);
        if (req.method === 'DELETE') {
          await store.edit((data) => {
            find(data.products, id, 'Product');
            data.products = data.products.filter((item) => item.id !== id);
            data.reviews = data.reviews.filter((item) => item.productId !== id);
            for (const cart of data.carts) cart.items = cart.items.filter((item) => item.id !== id);
          });
          return send(204);
        }
        const body = await readJson(req);
        const fields = ['name', 'category', 'price', 'icon', 'color', 'rating'];
        v.fields(body, fields, req.method === 'PATCH' ? [] : ['name', 'category', 'price']);
        if (!Object.keys(body).length) throw new v.HttpError(400, 'Provide fields to update');
        const result = await store.edit((data) => {
          if (id === null) {
            const record = { id: data.nextIds.products++, ...v.product(body) };
            data.products.push(record);
            return record;
          }
          const current = find(data.products, id, 'Product');
          const updated = v.product(req.method === 'PATCH' ? { ...current, ...body } : body);
          Object.assign(current, updated);
          return current;
        });
        return send(id === null ? 201 : 200, result, id === null ? { Location: `/api/products/${result.id}` } : {});
      }

      if (route === '/api/auth/signup' || route === '/api/auth/login') {
        methods('POST');
        const body = await readJson(req);
        const signup = route.endsWith('/signup');
        v.fields(body, signup ? ['name', 'email', 'password'] : ['email', 'password']);
        const email = v.email(body.email);
        const password = v.password(body.password);
        let name;
        let passwordHash;
        let userId;
        if (signup) {
          name = v.text(body.name, 'name', 3);
          passwordHash = await auth.hashPassword(password);
        } else {
          const user = (await store.read()).users.find((item) => item.email === email);
          if (!user || !await auth.verifyPassword(password, user.passwordHash)) {
            throw new v.HttpError(401, 'Wrong email or password');
          }
          userId = user.id;
        }
        const result = await store.edit((data) => {
          let user;
          if (signup) {
            if (data.users.some((item) => item.email === email)) {
              throw new v.HttpError(409, 'An account with this email already exists');
            }
            user = { id: data.nextIds.users++, name, email, passwordHash, createdAt: new Date().toISOString() };
            data.users.push(user);
          } else user = find(data.users, userId, 'User');
          return auth.signIn(data, req, user);
        });
        auth.setSessionCookie(res, result.token);
        return send(signup ? 201 : 200, { user: result.user });
      }

      if (route === '/api/auth/me') {
        methods('GET');
        const data = await store.read();
        const session = auth.sessionFor(data, req);
        const user = data.users.find((item) => item.id === session?.userId);
        return send(200, { user: user ? auth.publicUser(user) : null });
      }

      if (route === '/api/auth/logout') {
        methods('POST');
        await store.edit((data) => {
          const session = auth.sessionFor(data, req);
          if (session) data.sessions = data.sessions.filter((item) => item.id !== session.id);
        });
        auth.setSessionCookie(res, '');
        return send(204);
      }

      const cartRoute = /^\/api\/cart(?:\/items(?:\/([^/]+))?)?$/.exec(route);
      if (cartRoute) {
        const itemId = cartRoute[1] === undefined ? null : v.id(cartRoute[1]);
        const collection = route === '/api/cart';
        methods(...(collection ? ['GET', 'DELETE'] : itemId === null ? ['POST'] : ['PATCH', 'DELETE']));
        let body;
        if (req.method === 'POST' || req.method === 'PATCH') {
          body = await readJson(req);
          v.fields(body, itemId === null ? ['productId', 'qty'] : ['qty']);
          v.integer(body.qty, 'qty', 1, 10);
          if (itemId === null) v.integer(body.productId, 'productId');
        }
        const result = await withSession(req, res, (data, session) => {
          const cart = auth.getCart(data, session);
          if (req.method === 'DELETE' && collection) cart.items = [];
          else if (req.method !== 'GET') {
            const productId = itemId ?? body.productId;
            const item = cart.items.find((line) => line.id === productId);
            if (req.method === 'POST') {
              find(data.products, productId, 'Product');
              const qty = (item?.qty || 0) + body.qty;
              if (qty > 10) throw new v.HttpError(400, 'A cart can contain at most 10 of one product');
              if (item) item.qty = qty;
              else cart.items.push({ id: productId, qty });
            } else {
              if (!item) throw new v.HttpError(404, 'Cart item not found');
              if (req.method === 'PATCH') item.qty = body.qty;
              else cart.items = cart.items.filter((line) => line.id !== productId);
            }
          }
          return cartSummary(data, cart);
        });
        return send(req.method === 'POST' ? 201 : 200, result);
      }

      const reviews = /^\/api\/reviews(?:\/([^/]+))?$/.exec(route);
      if (reviews) {
        const id = reviews[1] === undefined ? null : v.id(reviews[1]);
        methods(...(id === null ? ['GET', 'POST'] : ['GET', 'PATCH', 'DELETE']));
        if (req.method === 'GET') {
          const data = await store.read();
          const session = auth.sessionFor(data, req);
          if (id !== null) return send(200, reviewView(data, find(data.reviews, id, 'Review'), session));
          const productId = url.searchParams.has('productId') ? v.id(url.searchParams.get('productId')) : null;
          return send(200, data.reviews.filter((item) => productId === null || item.productId === productId)
            .slice().reverse().map((item) => reviewView(data, item, session)));
        }
        let body;
        if (req.method !== 'DELETE') {
          body = await readJson(req);
          const allowed = ['name', 'productId', 'rating', 'text'];
          v.fields(body, allowed, id === null ? allowed : []);
          if (!Object.keys(body).length) throw new v.HttpError(400, 'Provide fields to update');
        }
        const result = await withSession(req, res, (data, session) => {
          let review;
          if (id !== null) {
            review = find(data.reviews, id, 'Review');
            if (!reviewView(data, review, session).canEdit) throw new v.HttpError(403, 'You can only edit your own reviews');
          }
          if (req.method === 'DELETE') {
            data.reviews = data.reviews.filter((item) => item.id !== id);
            return undefined;
          }
          const input = id === null ? body : { ...review, ...body };
          const fields = {
            name: v.text(input.name, 'name'),
            productId: v.integer(input.productId, 'productId'),
            rating: v.integer(input.rating, 'rating', 1, 5),
            text: v.text(input.text, 'text', 10, 2000),
          };
          find(data.products, fields.productId, 'Product');
          if (id === null) {
            review = { id: data.nextIds.reviews++, ...fields, owner: session.id, userId: session.userId, createdAt: new Date().toISOString() };
            data.reviews.push(review);
          } else Object.assign(review, fields);
          return reviewView(data, review, session);
        });
        return send(req.method === 'DELETE' ? 204 : id === null ? 201 : 200, result);
      }

      const orders = /^\/api\/orders(?:\/([^/]+))?$/.exec(route);
      if (orders) {
        const id = orders[1] === undefined ? null : orders[1];
        if (id !== null && !/^GH-[1-9]\d*$/.test(id)) throw new v.HttpError(400, 'Invalid order ID');
        methods(...(id === null ? ['GET', 'POST'] : ['GET', 'PATCH']));
        if (req.method === 'GET') {
          const data = await store.read();
          const { user } = auth.requireUser(data, req);
          const own = data.orders.filter((order) => order.userId === user.id);
          return send(200, id === null ? own.slice().reverse() : find(own, id, 'Order'));
        }
        const body = await readJson(req);
        const shipping = id === null ? v.shipping(body) : null;
        if (id !== null) {
          v.fields(body, ['status']);
          if (body.status !== 'cancelled') throw new v.HttpError(400, 'Only cancellation is supported');
        }
        const result = await store.edit((data) => {
          const { user, session } = auth.requireUser(data, req);
          if (id !== null) {
            const order = find(data.orders.filter((item) => item.userId === user.id), id, 'Order');
            if (order.status !== 'placed') throw new v.HttpError(409, 'Order cannot be cancelled again');
            order.status = 'cancelled';
            return order;
          }
          const cart = auth.getCart(data, session);
          if (!cart.items.length) throw new v.HttpError(400, 'Your cart is empty');
          const summary = cartSummary(data, cart);
          const order = {
            id: `GH-${data.nextIds.orders++}`, userId: user.id,
            items: summary.items.map(({ id, qty, product }) => ({ id, qty, name: product.name, price: product.price })),
            subtotal: summary.subtotal, shipping: summary.shipping, total: summary.total,
            shippingDetails: shipping, paymentStatus: 'unpaid', status: 'placed', createdAt: new Date().toISOString(),
          };
          data.orders.push(order);
          cart.items = []; // Order creation and cart clearing commit together.
          return order;
        });
        return send(id === null ? 201 : 200, result, id === null ? { Location: `/api/orders/${result.id}` } : {});
      }

      throw new v.HttpError(404, 'API endpoint not found');
    } catch (error) {
      if (res.headersSent) return res.destroy(error);
      if (!(error instanceof v.HttpError)) console.error('[API]', error);
      return send(error instanceof v.HttpError ? error.status : 500,
        { error: error instanceof v.HttpError ? error.message : 'Server error' });
    }
  });
}

module.exports = { createApp };
