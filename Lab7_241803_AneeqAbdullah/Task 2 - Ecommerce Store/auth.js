const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { HttpError } = require('./validate');
const deriveKey = promisify(scrypt);
const SESSION_SECONDS = 7 * 24 * 60 * 60;

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await deriveKey(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [salt, hex] = stored.split(':');
  const actual = await deriveKey(password, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const publicUser = ({ id, name, email }) => ({ id, name, email });
const tokenHash = (token) => createHash('sha256').update(token).digest('hex');

function sessionFor(data, req) {
  const token = /(?:^|;\s*)gh_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
  if (!token) return undefined;
  return data.sessions.find((session) => session.id === tokenHash(token) && session.expiresAt > Date.now());
}

function newSession(data, userId = null) {
  const token = randomBytes(32).toString('hex');
  const session = { id: tokenHash(token), userId, expiresAt: Date.now() + SESSION_SECONDS * 1000 };
  const expired = new Set(data.sessions.filter((item) => item.expiresAt <= Date.now()).map((item) => `guest:${item.id}`));
  data.sessions = data.sessions.filter((item) => item.expiresAt > Date.now());
  data.carts = data.carts.filter((cart) => !expired.has(cart.owner));
  data.sessions.push(session);
  return { session, token };
}

function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', `gh_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${token ? SESSION_SECONDS : 0}`);
}

function requireUser(data, req) {
  const session = sessionFor(data, req);
  const user = data.users.find((item) => item.id === session?.userId);
  if (!user) throw new HttpError(401, 'Please log in');
  return { user, session };
}

function requireAdmin(req, adminToken) {
  const supplied = Buffer.from(req.headers.authorization || '');
  const expected = Buffer.from(`Bearer ${adminToken}`);
  if (!adminToken || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    throw new HttpError(403, 'A configured ADMIN_TOKEN is required for catalogue changes');
  }
}

const cartOwner = (session) => session.userId ? `user:${session.userId}` : `guest:${session.id}`;

function getCart(data, session) {
  const owner = cartOwner(session);
  let cart = data.carts.find((item) => item.owner === owner);
  if (!cart) {
    cart = { owner, items: [] };
    data.carts.push(cart);
  }
  return cart;
}

// Rotate the cookie after login, merge the guest cart, and keep the user's cart.
function signIn(data, req, user) {
  const previous = sessionFor(data, req);
  const next = newSession(data, user.id);
  const target = getCart(data, next.session);
  if (previous && !previous.userId) {
    const guest = getCart(data, previous);
    for (const item of guest.items) {
      const existing = target.items.find((line) => line.id === item.id);
      if (existing) existing.qty = Math.min(10, existing.qty + item.qty);
      else target.items.push({ ...item });
    }
    data.carts = data.carts.filter((cart) => cart.owner !== cartOwner(previous));
    for (const review of data.reviews) {
      if (review.owner === previous.id) review.userId = user.id;
    }
  }
  if (previous) data.sessions = data.sessions.filter((item) => item.id !== previous.id);
  return { user: publicUser(user), token: next.token };
}

module.exports = {
  hashPassword, verifyPassword, publicUser, sessionFor, newSession,
  setSessionCookie, requireUser, requireAdmin, getCart, signIn,
};
