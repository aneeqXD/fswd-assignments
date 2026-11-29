/* Shared UI helpers and compatibility facade for the page scripts. */
const PRODUCTS = GadgetHub.Services.products.all();
const $ = (selector) => document.querySelector(selector);
const money = (amount) => "Rs " + Number(amount).toLocaleString("en-PK");
const load = (key, fallback) => GadgetHub.Services.storage.get(key, fallback);
const save = (key, value) => GadgetHub.Services.storage.set(key, value);
const findProduct = (id) => GadgetHub.Services.products.find(id);

function starsHtml(rating) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += `<i class="bi ${rating >= i ? "bi-star-fill" : rating >= i - 0.5 ? "bi-star-half" : "bi-star"}"></i>`;
  }
  return `<span class="stars small">${html}</span>`;
}

// Public functions retained for the store's existing page-level handlers.
const getCart = () => GadgetHub.Controllers.cart.get();
const setCart = (items) => {
  GadgetHub.Services.cart.set(items);
  updateBadge();
};
function addToCart(id, qty = 1) {
  const product = GadgetHub.Controllers.cart.add(id, qty);
  updateBadge();
  showToast(`<i class="bi bi-check-circle me-1"></i>${product.name} added to cart. <a href="cart.html" class="link-light">View cart</a>`);
}
function changeQty(id, qty) { GadgetHub.Controllers.cart.change(id, qty); updateBadge(); }
const removeItem = (id) => { GadgetHub.Controllers.cart.remove(id); updateBadge(); };
const clearCart = () => { GadgetHub.Controllers.cart.clear(); updateBadge(); };
const cartCount = () => GadgetHub.Controllers.cart.count();
const cartTotals = () => GadgetHub.Controllers.cart.totals();

async function hashPassword(text) { return GadgetHub.Controllers.auth.hashPassword(text); }
const getUsers = () => GadgetHub.Controllers.auth.getUsers();
const currentUser = () => GadgetHub.Controllers.auth.currentUser();
function logout() {
  GadgetHub.Controllers.auth.logout();
  location.href = "index.html";
}

function renderNavbar(active) {
  const user = currentUser();
  const link = (href, label, key) =>
    `<li class="nav-item"><a class="nav-link ${active === key ? "active fw-semibold" : ""}" href="${href}">${label}</a></li>`;
  $("#navbar").innerHTML = `
  <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top">
    <div class="container">
      <a class="navbar-brand" href="index.html"><i class="bi bi-lightning-charge-fill text-primary"></i> Gadget<span>Hub</span></a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="mainNav">
        <ul class="navbar-nav me-auto">
          ${link("index.html", "Home", "home")}
          ${link("index.html#products", "Products", "products")}
          ${link("index.html#reviews", "Reviews", "reviews")}
        </ul>
        <div class="d-flex align-items-center gap-2 mt-2 mt-lg-0">
          ${user
            ? `<div class="dropdown">
                 <button class="btn btn-outline-secondary btn-sm dropdown-toggle" data-bs-toggle="dropdown"><i class="bi bi-person-circle"></i> ${user.name.split(" ")[0]}</button>
                 <ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="#" onclick="logout()"><i class="bi bi-box-arrow-right me-2"></i>Log out</a></li></ul>
               </div>`
            : `<a class="btn btn-outline-primary btn-sm" href="login.html">Log in</a>
               <a class="btn btn-primary btn-sm" href="signup.html">Sign up</a>`}
          <a class="btn btn-light position-relative" href="cart.html" aria-label="Cart">
            <i class="bi bi-cart3"></i>
            <span id="cartBadge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">0</span>
          </a>
        </div>
      </div>
    </div>
  </nav>`;
  updateBadge();
}

function updateBadge() {
  const badge = $("#cartBadge");
  if (badge) {
    const count = cartCount();
    badge.textContent = count;
    badge.classList.toggle("d-none", count === 0);
  }
}

function renderFooter() {
  $("#footer").innerHTML = `
  <footer class="bg-dark text-light py-4 mt-5">
    <div class="container d-flex flex-column flex-md-row justify-content-between gap-2 small">
      <span><i class="bi bi-lightning-charge-fill text-primary"></i> GadgetHub · Lab 3 e-commerce store</span>
      <span><a class="link-light" href="pipeline.html">NestJS request pipeline demo</a> · Cash on Delivery · Free delivery over Rs 10,000 · © 2026 Aneeq Abdullah</span>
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
  bootstrap.Toast.getOrCreateInstance($("#toast"), { delay: 2500 }).show();
}
