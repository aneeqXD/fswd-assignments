/* =====================================================================
   GadgetHub: shared code for every page
   Data is loaded from the persistent Node.js API served with these pages.
   ===================================================================== */

// ---------- Products ----------
let PRODUCTS = [];
const state = { user: null, cart: { items: [], count: 0, subtotal: 0, shipping: 0, total: 0 } };

const $ = (sel) => document.querySelector(sel);
const money = (n) => "Rs " + n.toLocaleString("en-PK");
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

async function api(path, method = "GET", body) {
  const response = await fetch("/api" + path, {
    method,
    credentials: "same-origin",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const result = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result;
}

function showPageError(error) {
  let alert = $("#pageError");
  if (!alert) {
    alert = document.createElement("div");
    alert.id = "pageError";
    alert.className = "alert alert-danger";
    alert.setAttribute("role", "alert");
    $("main").prepend(alert);
  }
  alert.textContent = error.message;
}

// Every page waits for the server before rendering or checking login/cart state.
function onReady(callback) {
  const run = async () => {
    try {
      renderNavbar();
      renderFooter();
      if (location.protocol === "file:") {
        throw new Error("Start the store with node server.js, then open http://localhost:3005.");
      }
      const [products, account, cart] = await Promise.all([
        api("/products"), api("/auth/me"), api("/cart")
      ]);
      PRODUCTS = products;
      state.user = account.user;
      setCartState(cart);
      if ($('#authArtwork') && PRODUCTS[0]) $('#authArtwork').innerHTML = productArt(PRODUCTS[0]);
      await callback();
    } catch (error) { showPageError(error); }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
}

function starsHtml(rating) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += `<i class="bi ${rating >= i ? "bi-star-fill" : rating >= i - 0.5 ? "bi-star-half" : "bi-star"}"></i>`;
  }
  return `<span class="stars small">${html}</span>`;
}

// ---------- Cart: a display cache of the server's current cart ----------
const getCart = () => state.cart.items.map(({ id, qty }) => ({ id, qty }));
const cartCount = () => state.cart.count;
const cartTotals = () => state.cart;

function setCartState(cart) {
  state.cart = cart;
  for (const { product } of cart.items) {
    const index = PRODUCTS.findIndex((item) => item.id === product.id);
    if (index === -1) PRODUCTS.push(product);
    else PRODUCTS[index] = product;
  }
  updateBadge();
}

let cartQueue = Promise.resolve();
function updateCart(method, path, body) {
  const pending = cartQueue.then(async () => {
    setCartState(await api(path, method, body));
    if (typeof renderCart === "function") renderCart();
  });
  cartQueue = pending.catch(() => {});
  return pending;
}

async function addToCart(id, qty = 1) {
  try {
    await updateCart("POST", "/cart/items", { productId: id, qty });
    showToast(`<i class="bi bi-check-circle me-1"></i>${escapeHtml(findProduct(id).name)} added to cart. <a href="cart.html" class="link-light">View cart</a>`);
  } catch (error) { showToast(escapeHtml(error.message)); }
}

async function changeQty(id, qty) {
  try {
    if (qty <= 0) await updateCart("DELETE", `/cart/items/${id}`);
    else await updateCart("PATCH", `/cart/items/${id}`, { qty: Math.min(qty, 10) });
  } catch (error) { showToast(escapeHtml(error.message)); }
}

async function removeItem(id) {
  try { await updateCart("DELETE", `/cart/items/${id}`); }
  catch (error) { showToast(escapeHtml(error.message)); }
}

async function clearCart() {
  try { await updateCart("DELETE", "/cart"); }
  catch (error) { showToast(escapeHtml(error.message)); }
}

// ---------- Auth ----------
const currentUser = () => state.user;
const nextPage = () => {
  const next = new URLSearchParams(location.search).get("next");
  return ["index.html", "cart.html", "checkout.html"].includes(next) ? next : "index.html";
};
async function logout() {
  try {
    await api("/auth/logout", "POST");
    location.href = "index.html";
  } catch (error) { showToast(escapeHtml(error.message)); }
}

// ---------- Navbar (same on every page) ----------
const brandMark = () => `<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M3 3h12v12H3zM17 3h12v12H17zM3 17h12v12H3z" fill="currentColor"/><path d="M17 17h12v12H17z" fill="currentColor" opacity=".35"/></svg>`;
function renderNavbar(active) {
  const user = currentUser();
  const link = (href, label, key) =>
    `<li class="nav-item"><a class="nav-link ${active === key ? "active" : ""}" href="${href}" ${active === key ? 'aria-current="page"' : ''}>${label}</a></li>`;
  $("#navbar").innerHTML = `
  <div class="announcement"><div class="container"><span><span class="signal"></span>A little upgrade. A lot of possibility.</span><span>Complimentary delivery on orders from Rs 10,000 <i class="bi bi-arrow-up-right ms-2"></i></span><span class="region">PAKISTAN / PKR</span></div></div>
  <nav class="navbar navbar-expand-lg" aria-label="Main navigation" data-bs-theme="dark">
    <div class="container">
      <a class="navbar-brand" href="index.html">${brandMark()}<span>gadgethub<span class="wordmark-dot">.</span></span></a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="mainNav">
        <ul class="navbar-nav me-auto">
          ${link("index.html", "Discover", "home")}
          ${link("index.html#products", "The collection", "products")}
          ${link("index.html#reviews", "The community", "reviews")}
        </ul>
        <div class="nav-actions">
          ${user
            ? `<div class="dropdown">
                 <button class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-person-circle"></i> ${escapeHtml(user.name.split(" ")[0])}</button>
                 <ul class="dropdown-menu dropdown-menu-end"><li><button class="dropdown-item" type="button" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Log out</button></li></ul>
               </div>`
            : `<a class="nav-login" href="login.html">Log in</a>
               <a class="btn btn-outline-primary btn-sm" href="signup.html">Join the hub <i class="bi bi-arrow-up-right"></i></a>`}
          <a class="nav-cart" href="cart.html" aria-label="Shopping bag">
            <i class="bi bi-bag"></i>
            <span id="cartBadge" aria-live="polite">0</span>
          </a>
        </div>
      </div>
    </div>
  </nav>`;
  updateBadge();
}
function updateBadge() {
  const badge = $("#cartBadge");
  if (badge) { badge.textContent = cartCount(); badge.classList.toggle("d-none", cartCount() === 0); }
}

// ---------- Footer + toast ----------
function renderFooter() {
  $("#footer").innerHTML = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top"><div><a class="navbar-brand" href="index.html">${brandMark()}<span>gadgethub<span class="wordmark-dot">.</span></span></a><p>A considered collection. An upgraded everyday.</p></div>
        <div class="footer-links"><a href="index.html#products">Explore the collection</a><a href="index.html#reviews">Our community</a><a href="cart.html">Your bag <i class="bi bi-arrow-up-right ms-1"></i></a></div>
      </div>
      <div class="footer-bottom"><span>© 2026 Aneeq Abdullah. Made for the everyday.</span><span class="footer-location"><span class="signal"></span>PAKISTAN <span class="ms-3">PKR / Rs</span></span></div>
    </div>
  </footer>
  <div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div id="toast" class="toast text-bg-dark border-0" role="status" aria-live="polite">
      <div class="d-flex"><div class="toast-body" id="toastBody"></div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>
    </div>
  </div>`;
}
function showToast(html) {
  $("#toastBody").innerHTML = html;
  if (window.bootstrap) bootstrap.Toast.getOrCreateInstance($("#toast"), { delay: 2500 }).show();
  else $("#toast").classList.add("show");
}
