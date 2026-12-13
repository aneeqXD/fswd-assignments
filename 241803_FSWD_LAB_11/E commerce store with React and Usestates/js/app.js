/* =====================================================================
   GadgetHub: shared code for every page
   Data lives in the browser's localStorage (front-end demo, no server).
   ===================================================================== */

// ---------- Products ----------
const PRODUCTS = [
  { id: 1, name: "Wireless Headphones", category: "Audio", price: 7499, icon: "bi-headphones", color: "#e7f0ff", rating: 4.5 },
  { id: 2, name: "Bluetooth Speaker", category: "Audio", price: 4999, icon: "bi-speaker", color: "#fff1e6", rating: 4.2 },
  { id: 3, name: "Smart Watch", category: "Wearables", price: 9999, icon: "bi-smartwatch", color: "#e9fbf0", rating: 4.6 },
  { id: 4, name: "Fitness Band", category: "Wearables", price: 3499, icon: "bi-heart-pulse", color: "#ffe9ec", rating: 4.0 },
  { id: 5, name: "Mechanical Keyboard", category: "Accessories", price: 8999, icon: "bi-keyboard", color: "#f1ecff", rating: 4.7 },
  { id: 6, name: "Wireless Mouse", category: "Accessories", price: 2299, icon: "bi-mouse", color: "#eaf7fb", rating: 4.3 },
  { id: 7, name: "Power Bank 20000mAh", category: "Accessories", price: 4599, icon: "bi-battery-charging", color: "#fffbe6", rating: 4.4 },
  { id: 8, name: "Action Camera", category: "Cameras", price: 18999, icon: "bi-camera", color: "#eef0f3", rating: 4.5 }
];

const $ = (sel) => document.querySelector(sel);
const money = (n) => "Rs " + n.toLocaleString("en-PK");
const load = (key, fallback) => JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

function starsHtml(rating) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += `<i class="bi ${rating >= i ? "bi-star-fill" : rating >= i - 0.5 ? "bi-star-half" : "bi-star"}"></i>`;
  }
  return `<span class="stars small">${html}</span>`;
}

// ---------- Cart: [{ id, qty }] ----------
const getCart = () => load("gh_cart", []);
const setCart = (cart) => { save("gh_cart", cart); updateBadge(); };

function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) item.qty += qty; else cart.push({ id, qty });
  setCart(cart);
  showToast(`<i class="bi bi-check-circle me-1"></i>${findProduct(id).name} added to cart. <a href="cart.html" class="link-light">View cart</a>`);
}
function changeQty(id, qty) {
  let cart = getCart();
  if (qty <= 0) cart = cart.filter((i) => i.id !== id);
  else cart.find((i) => i.id === id).qty = Math.min(qty, 10);   // max 10 of one item
  setCart(cart);
}
const removeItem = (id) => setCart(getCart().filter((i) => i.id !== id));
const clearCart = () => setCart([]);
const cartCount = () => getCart().reduce((sum, i) => sum + i.qty, 0);

function cartTotals() {
  const subtotal = getCart().reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 250;   // free delivery over Rs 10,000
  return { subtotal, shipping, total: subtotal + shipping };
}

// ---------- Auth ----------
async function hashPassword(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const getUsers = () => load("gh_users", []);
const currentUser = () => load("gh_user", null);
function logout() { localStorage.removeItem("gh_user"); location.href = "index.html"; }

// ---------- Navbar (same on every page) ----------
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
  if (badge) { badge.textContent = cartCount(); badge.classList.toggle("d-none", cartCount() === 0); }
}

// ---------- Footer + toast ----------
function renderFooter() {
  $("#footer").innerHTML = `
  <footer class="bg-dark text-light py-4 mt-5">
    <div class="container d-flex flex-column flex-md-row justify-content-between gap-2 small">
      <span><i class="bi bi-lightning-charge-fill text-primary"></i> GadgetHub · Lab 3 e-commerce store</span>
      <span>Cash on Delivery · Free delivery over Rs 10,000 · © 2026 Aneeq Abdullah</span>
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
