import { useEffect, useMemo, useState } from "react";

const PRODUCTS = [
  { id: 1, name: "Wireless Headphones", category: "Audio", price: 7499, icon: "bi-headphones", color: "#e7f0ff", rating: 4.5 },
  { id: 2, name: "Bluetooth Speaker", category: "Audio", price: 4999, icon: "bi-speaker", color: "#fff1e6", rating: 4.2 },
  { id: 3, name: "Smart Watch", category: "Wearables", price: 9999, icon: "bi-smartwatch", color: "#e9fbf0", rating: 4.6 },
  { id: 4, name: "Fitness Band", category: "Wearables", price: 3499, icon: "bi-heart-pulse", color: "#ffe9ec", rating: 4.0 },
  { id: 5, name: "Mechanical Keyboard", category: "Accessories", price: 8999, icon: "bi-keyboard", color: "#f1ecff", rating: 4.7 },
  { id: 6, name: "Wireless Mouse", category: "Accessories", price: 2299, icon: "bi-mouse", color: "#eaf7fb", rating: 4.3 },
  { id: 7, name: "Power Bank 20000mAh", category: "Accessories", price: 4599, icon: "bi-battery-charging", color: "#fffbe6", rating: 4.4 },
  { id: 8, name: "Action Camera", category: "Cameras", price: 18999, icon: "bi-camera", color: "#eef0f3", rating: 4.5 },
];
const SAMPLE_REVIEWS = [
  { name: "Hamza Ali", product: "Wireless Headphones", rating: 5, text: "Great sound and the battery lasts all week. Delivered to Lahore in 2 days." },
  { name: "Sara Khan", product: "Smart Watch", rating: 4, text: "Looks premium and tracks steps well. Strap could be softer." },
  { name: "Usman Raza", product: "Mechanical Keyboard", rating: 5, text: "Typing feels amazing. Cash on Delivery made ordering easy." },
];
const CATEGORIES = ["All", "Audio", "Wearables", "Accessories", "Cameras"];
const ROUTES = ["home", "cart", "checkout", "login", "signup"];
const readStorage = (key, fallback) => {
  try { return (() => { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); })(); }
  catch { return fallback; }
};
const getRoute = () => {
  const route = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  return route || "home";
};
const money = (amount) => `Rs ${Number(amount).toLocaleString("en-PK")}`;
const findProduct = (id) => PRODUCTS.find((product) => product.id === Number(id));
const readUser = () => {
  const user = readStorage("gh_user", null);
  return user && typeof user.name === "string" && typeof user.email === "string" ? user : null;
};
const readCart = () => {
  const saved = readStorage("gh_cart", []);
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((item) => {
    const product = findProduct(item?.id);
    const quantity = Number(item?.qty);
    return product && Number.isFinite(quantity) && quantity > 0
      ? [{ id: product.id, qty: Math.min(10, Math.max(1, Math.floor(quantity))) }]
      : [];
  });
};
const readReviews = () => {
  const saved = readStorage("gh_reviews", []);
  return Array.isArray(saved) ? [...saved, ...SAMPLE_REVIEWS] : [...SAMPLE_REVIEWS];
};

function Stars({ rating }) {
  return <span className="stars small" aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <i key={i} className={`bi ${rating >= i + 1 ? "bi-star-fill" : rating >= i + 0.5 ? "bi-star-half" : "bi-star"}`} />)} <span className="text-body-secondary ms-1">{rating}</span></span>;
}

function Navbar({ page, user, cartCount, cartTotal, navigate, onLogout, search, setSearch, category, setCategory }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const categories = ["All", "Audio", "Wearables", "Accessories", "Cameras"];
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const sectionLink = (id) => (event) => { event.preventDefault(); setMenuOpen(false); if (page === "home") scrollTo(id); else { navigate("home"); window.setTimeout(() => scrollTo(id), 100); } };
  const routeLink = (route) => { setMenuOpen(false); navigate(route); };
  return <header className="store-header">
    <div className="container header-main">
      <button className="brand-mark" type="button" onClick={() => routeLink("home")} aria-label="GadgetHub home"><span className="brand-icon"><i className="bi bi-cpu" /></span><span>GADGET<span className="brand-accent">HUB</span><small>TECH FOR EVERY DAY</small></span></button>
      <form className="header-search" role="search" onSubmit={(event) => { event.preventDefault(); sectionLink("products")(event); }}><i className="bi bi-search" /><input aria-label="Search products" placeholder="Search products, categories..." value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>Enter</kbd></form>
      <div className="header-actions">
        {user ? <button className="header-account" onClick={() => routeLink("home")}><span className="account-avatar"><i className="bi bi-person" /></span><span><small>Welcome back</small><strong>{user.name.split(" ")[0]}</strong></span></button> : <button className="header-icon-link" onClick={() => routeLink("login")}><i className="bi bi-person" /><span>Account</span></button>}
        {user && <button className="header-icon-link logout-link" onClick={() => { setMenuOpen(false); onLogout(); }}><i className="bi bi-box-arrow-right" /><span>Log out</span></button>}
        <button className="header-cart" onClick={() => routeLink("cart")} aria-label={"Cart, " + cartCount + " " + (cartCount === 1 ? "item" : "items")}><span className="cart-icon-wrap"><i className="bi bi-bag" />{cartCount > 0 && <b>{cartCount}</b>}</span><span className="cart-total"><small>YOUR CART</small><strong>{money(cartTotal)}</strong></span></button>
      </div>
      <button className="mobile-menu-button" type="button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen((open) => !open)}><i className={"bi " + (menuOpen ? "bi-x-lg" : "bi-list")} /></button>
    </div>
    <div className={"store-nav " + (menuOpen ? "is-open" : "")}>
      <div className="container nav-inner">
        <nav className="main-links" aria-label="Main navigation"><a className={page === "home" ? "active" : ""} href="#/" onClick={(event) => { event.preventDefault(); routeLink("home"); }}>Home</a><a href="#products" onClick={sectionLink("products")}>Shop all</a><a href="#reviews" onClick={sectionLink("reviews")}>Reviews</a></nav>
        <div className="nav-categories" aria-label="Shop by category">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => { setMenuOpen(false); setCategory(item); if (page !== "home") routeLink("home"); window.setTimeout(() => scrollTo("products"), 80); }}>{item === "All" ? "All gear" : item}</button>)}</div>
      </div>
    </div>
  </header>;
}
function Footer() { return <footer className="site-footer py-4 mt-auto"><div className="container d-flex flex-column flex-md-row justify-content-between gap-2 small"><span><i className="bi bi-lightning-charge-fill me-1" /> GadgetHub - Everyday tech, delivered.</span><span>Cash on Delivery - Free delivery over Rs 10,000 - Copyright 2026 GadgetHub</span></div></footer>; }

function HomePage({ category, setCategory, addToCart, reviews, user, submitReview, toast, search, setSearch }) {
  const [review, setReview] = useState({ name: user?.name ?? "", product: PRODUCTS[0].name, rating: "5", text: "" });
  useEffect(() => { if (user && !review.name) setReview((current) => ({ ...current, name: user.name })); }, [user]);
  const normalizedSearch = search.trim().toLowerCase();
  const averageRating = reviews.length ? reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / reviews.length : 0;
  const shown = PRODUCTS.filter((product) => (category === "All" || product.category === category) && (!normalizedSearch || (product.name + " " + product.category).toLowerCase().includes(normalizedSearch)));
  const headphones = PRODUCTS[0];
  const speaker = PRODUCTS[1];
  const watch = PRODUCTS[2];
  const scrollToProducts = () => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  function sendReview(event) { event.preventDefault(); submitReview({ ...review, rating: Number(review.rating), name: review.name.trim(), text: review.text.trim() }); setReview((current) => ({ ...current, text: "" })); }
  return <main className="container home-main">
    <div className="home-breadcrumb"><span>GadgetHub</span><i className="bi bi-chevron-right" /><strong>Discover</strong><span className="breadcrumb-note">Curated tech for your everyday</span></div>
    <div className="featured-layout">
      <section className="featured-panel">
        <div className="featured-copy"><span className="eyebrow"><i className="bi bi-stars" /> THE EVERYDAY TECH EDIT</span><p className="featured-kicker">GADGETHUB SELECT / AUDIO</p><h1>Sound that moves <span>with you.</span></h1><p className="featured-description">Find your focus, your rhythm, and your next favorite thing with rich, wireless sound.</p><div className="spec-pills"><span>Wireless freedom</span><span>All-day comfort</span><span>Rich, clear sound</span></div><div className="feature-buttons"><button className="button-cyan" onClick={scrollToProducts}>Explore the collection <i className="bi bi-arrow-right" /></button><button className="button-quiet" onClick={() => addToCart(headphones.id)}>Add headphones <span>{money(headphones.price)}</span></button></div></div>
        <div className="featured-art"><div className="art-glow" /><div className="art-ring art-ring-one" /><div className="art-ring art-ring-two" /><div className="headphone-object"><i className={"bi " + headphones.icon} /></div><span className="art-label"><i className="bi bi-lightning-charge-fill" /> EDITOR'S PICK</span><span className="art-shipping"><i className="bi bi-truck" /> Delivery across Pakistan</span></div>
      </section>
      <div className="feature-stack">
        <article className="mini-feature mini-audio"><div className="mini-copy"><span className="mini-tag">PORTABLE AUDIO</span><h2>{speaker.name}</h2><p>Room-filling sound. Portable by design.</p><strong>{money(speaker.price)}</strong><button onClick={() => addToCart(speaker.id)}>Add to cart <i className="bi bi-arrow-up-right" /></button></div><div className="mini-art"><i className={"bi " + speaker.icon} /></div></article>
        <article className="mini-feature mini-wearable"><div className="mini-copy"><span className="mini-tag">SMARTER EVERY DAY</span><h2>{watch.name}</h2><p>Keep your day in rhythm.</p><strong>{money(watch.price)}</strong><button onClick={() => addToCart(watch.id)}>Add to cart <i className="bi bi-arrow-up-right" /></button></div><div className="mini-art"><i className={"bi " + watch.icon} /></div></article>
      </div>
    </div>
    <div className="quick-category-row" aria-label="Browse categories">{["Audio", "Wearables", "Accessories", "Cameras"].map((item) => <button key={item} className={category === item ? "selected" : ""} onClick={() => { setCategory(category === item ? "All" : item); scrollToProducts(); }}><i className={"bi " + (item === "Audio" ? "bi-headphones" : item === "Wearables" ? "bi-smartwatch" : item === "Cameras" ? "bi-camera" : "bi-keyboard")} />{item}<i className="bi bi-arrow-up-right category-arrow" /></button>)}</div>
    <section id="products" className="catalog-section"><div className="section-heading"><div><span className="section-overline">THE GOOD STUFF</span><h2>Trending tech <span>&amp; best sellers</span></h2><p>Thoughtful upgrades for work, play, and everything in between.</p></div><label className="catalog-search"><i className="bi bi-search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter products" aria-label="Filter products" />{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><i className="bi bi-x-lg" /></button>}</label></div>
      <div className="active-filter-row"><span>{shown.length} {shown.length === 1 ? "product" : "products"} {category !== "All" ? "in " + category : "to explore"}</span>{category !== "All" && <button onClick={() => setCategory("All")}>Clear category <i className="bi bi-x" /></button>}</div>
      {shown.length ? <div className="product-grid">{shown.map((product, index) => <article className="tech-card" key={product.id} style={{ "--card-delay": index * 50 + "ms" }}><div className="tech-art" style={{ "--product-tint": product.color }}><span className="rating-pill"><i className="bi bi-star-fill" /> {product.rating.toFixed(1)}</span><span className="stock-pill"><i className="bi bi-check-circle-fill" /> In stock</span><i className={"bi " + product.icon + " tech-product-icon"} /><span className="tech-art-orb" /></div><div className="tech-card-body"><span className="tech-category">{product.category}</span><h3>{product.name}</h3><div className="tech-card-bottom"><strong>{money(product.price)}</strong><button className="add-product-button" onClick={() => addToCart(product.id)} aria-label={"Add " + product.name + " to cart"}><i className="bi bi-plus-lg" /><span>Add to cart</span></button></div></div></article>)}</div> : <div className="catalog-empty"><i className="bi bi-search" /><h3>No matches yet</h3><p>Try another product name or choose a different category.</p><button onClick={() => { setSearch(""); setCategory("All"); }}>Show all products</button></div>}
    </section>
    <section id="reviews" className="reviews-section"><div className="section-heading"><div><span className="section-overline">REAL WORDS, REAL GEAR</span><h2>Good things get <span>shared.</span></h2><p>Notes from customers who found their new favorite.</p></div><div className="review-score"><strong>{averageRating.toFixed(1)}</strong><span><Stars rating={averageRating} /><small>Customer rating</small></span></div></div><div className="reviews-layout"><div className="review-grid">{reviews.map((item, index) => <article className="review-card" key={item.name + "-" + index}><div className="review-card-head"><span className="review-avatar">{item.name.slice(0, 1).toUpperCase()}</span><span><strong>{item.name}</strong><small>{item.product}</small></span><Stars rating={item.rating} /></div><p>&ldquo;{item.text}&rdquo;</p></article>)}</div><div className="review-form-card"><span className="section-overline">YOUR TAKE</span><h3>Write a review</h3><p>Help someone find their next favorite.</p><form onSubmit={sendReview}><label htmlFor="rvName">Your name</label><input id="rvName" required minLength="2" value={review.name} onChange={(event) => setReview({ ...review, name: event.target.value })} /><label htmlFor="rvProduct">Product</label><select id="rvProduct" value={review.product} onChange={(event) => setReview({ ...review, product: event.target.value })}>{PRODUCTS.map((product) => <option key={product.id}>{product.name}</option>)}</select><div className="review-form-row"><div><label htmlFor="rvRating">Rating</label><select id="rvRating" value={review.rating} onChange={(event) => setReview({ ...review, rating: event.target.value })}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} out of 5</option>)}</select></div><div><label htmlFor="rvText">Your review</label><textarea id="rvText" rows="3" required minLength="10" value={review.text} onChange={(event) => setReview({ ...review, text: event.target.value })} /></div></div><button className="button-cyan" type="submit">Post review <i className="bi bi-arrow-right" /></button></form></div></div></section>
    {toast && <Toast message={toast} />}
  </main>;
}
function Toast({ message }) { return <div className="toast-message" role="status"><i className="bi bi-check-circle me-2" />{message}</div>; }

function CartPage({ cart, changeQty, removeItem, clearCart, totals, count, navigate }) {
  if (!cart.length) return <main className="container page-shell"><div className="page-breadcrumb"><button onClick={() => navigate("home")}>Home</button><i className="bi bi-chevron-right" /><strong>Cart</strong></div><div className="empty-state"><i className="bi bi-bag-x" /><h1>Your cart is waiting</h1><p>Explore the collection and add something useful to your setup.</p><button className="button-cyan" onClick={() => navigate("home")}>Browse products <i className="bi bi-arrow-right" /></button></div></main>;
  return <main className="container page-shell">
    <div className="page-breadcrumb"><button onClick={() => navigate("home")}>Home</button><i className="bi bi-chevron-right" /><strong>Your cart</strong></div>
    <div className="checkout-progress"><div className="progress-step current"><span>01</span><strong>Cart</strong></div><i /><div className="progress-step"><span>02</span><strong>Delivery</strong></div><i /><div className="progress-step"><span>03</span><strong>Confirmation</strong></div></div>
    <div className="cart-page-heading"><div><span className="section-overline">YOUR SELECTION</span><h1>Shopping cart <span>({count} {count === 1 ? "item" : "items"})</span></h1></div><button className="remove-all-button" onClick={clearCart}><i className="bi bi-trash3" /> Clear cart</button></div>
    <div className="cart-layout"><section className="cart-items" aria-label="Cart items">{cart.map((item) => { const product = findProduct(item.id); if (!product) return null; return <article className="cart-item-card" key={item.id}><div className="cart-product-art" style={{ "--product-tint": product.color }}><i className={"bi " + product.icon} /></div><div className="cart-product-info"><span className="tech-category">{product.category}</span><h2>{product.name}</h2><p><i className="bi bi-check-circle-fill" /> In stock - ready to ship</p><button className="cart-remove-inline" onClick={() => removeItem(product.id)}><i className="bi bi-trash3" /> Remove</button></div><div className="cart-qty-control"><button disabled={item.qty <= 1} onClick={() => changeQty(product.id, item.qty - 1)} aria-label={"Decrease " + product.name + " quantity"}><i className="bi bi-dash-lg" /></button><span>{item.qty}</span><button disabled={item.qty >= 10} onClick={() => changeQty(product.id, item.qty + 1)} aria-label={"Increase " + product.name + " quantity"}><i className="bi bi-plus-lg" /></button></div><strong className="cart-item-price">{money(product.price * item.qty)}</strong></article>; })}
      <button className="continue-shopping" onClick={() => navigate("home")}><i className="bi bi-arrow-left" /> Continue shopping</button>
    </section>
    <aside className="order-summary"><span className="section-overline">A QUICK RECAP</span><h2>Order summary</h2><div className="summary-lines"><div><span>Subtotal <small>({count} items)</small></span><strong>{money(totals.subtotal)}</strong></div><div><span>Delivery</span><strong>{totals.shipping ? money(totals.shipping) : <em>Free</em>}</strong></div></div><p className="shipping-note"><i className="bi bi-truck" /> {totals.shipping ? "Free delivery on orders over Rs 10,000" : "You unlocked free delivery"}</p><div className="summary-total"><span>Total</span><strong>{money(totals.total)}</strong></div><button className="checkout-button" onClick={() => navigate("checkout")}>Continue to checkout <i className="bi bi-arrow-right" /></button><div className="checkout-assurance"><span><i className="bi bi-shield-check" /> Secure checkout</span><span><i className="bi bi-cash-coin" /> Cash on Delivery</span><span><i className="bi bi-arrow-repeat" /> Easy order support</span></div></aside></div>
  </main>;
}
function AuthPage({ mode, onLogin, onSignup, navigate, next }) {
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "", terms: false });
  const [error, setError] = useState("");
  const signup = mode === "signup";
  async function submit(event) { event.preventDefault(); setError(""); if (signup && values.password !== values.confirm) { setError("Passwords do not match."); return; }
    const result = signup ? await onSignup(values) : await onLogin(values.email, values.password);
    if (result.error) setError(result.error); else navigate(next || "home");
  }
  return <main className="container py-5"><div className="card auth-card mx-auto border-0 shadow-sm"><div className="card-body p-4"><h1 className="h3 fw-bold mb-1">{signup ? "Create your account" : "Welcome back"}</h1><p className="text-body-secondary mb-4">{signup ? "Sign up to place orders and track them." : "Log in to continue shopping."}</p>{!signup && next === "checkout" && <div className="alert alert-info">Please log in to check out.</div>}{error && <div className="alert alert-danger" role="alert">{error}</div>}
    <form onSubmit={submit}><div className="mb-3">{signup && <><label className="form-label" htmlFor="authName">Full name</label><input className="form-control" id="authName" required minLength="3" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} /></>}</div><div className="mb-3"><label className="form-label" htmlFor="authEmail">Email</label><input className="form-control" id="authEmail" type="email" required value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} /></div><div className="mb-3"><label className="form-label" htmlFor="authPassword">Password</label><input className="form-control" id="authPassword" type="password" required minLength={signup ? 6 : undefined} value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} /></div>{signup && <><div className="mb-3"><label className="form-label" htmlFor="confirm">Confirm password</label><input className="form-control" id="confirm" type="password" required value={values.confirm} onChange={(e) => setValues({ ...values, confirm: e.target.value })} /></div><div className="form-check mb-3"><input className="form-check-input" id="terms" type="checkbox" required checked={values.terms} onChange={(e) => setValues({ ...values, terms: e.target.checked })} /><label className="form-check-label" htmlFor="terms">I agree to the terms and conditions</label></div></>}
    <button className="btn btn-primary w-100">{signup ? "Sign up" : "Log in"}</button></form><p className="text-center small mt-3 mb-0">{signup ? <>Already have an account? <button className="btn btn-link p-0" onClick={() => navigate("login")}>Log in</button></> : <>New here? <button className="btn btn-link p-0" onClick={() => navigate("signup")}>Create an account</button></>}</p></div></div></main>;
}

function CheckoutPage({ cart, totals, user, onPlaceOrder, navigate }) {
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const [fields, setFields] = useState({ name: user?.name ?? "", phone: "", address: "", city: "", postal: "", payment: "Cash on Delivery" });
  function submit(event) { event.preventDefault(); if (!event.currentTarget.reportValidity()) return; const id = `GH-${Math.floor(100000 + Math.random() * 900000)}`; onPlaceOrder({ id, fields }); setOrderId(id); }
  const input = (key, label, props = {}) => <div className="col-md-6"><label className="form-label" htmlFor={key}>{label}</label><input className="form-control" id={key} required value={fields[key]} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} {...props} /></div>;
  if (orderId) return <main className="container py-5 page-content"><div className="card border-0 shadow-sm mx-auto text-center p-4" style={{ maxWidth: 520 }}><i className="bi bi-check-circle-fill text-success display-3" /><h1 className="h4 fw-bold mt-3">Order placed!</h1><p>Thank you for shopping with GadgetHub.</p><p className="text-body-secondary">Order number <strong>{orderId}</strong></p><button className="btn btn-primary" onClick={() => navigate("home")}>Continue shopping</button></div></main>;
  if (!cart.length) return <main className="container py-5 page-content"><div className="empty-state"><i className="bi bi-bag-x" /><h1>Your cart is empty</h1><p>Find something useful for your everyday setup.</p><button className="btn btn-primary" onClick={() => navigate("home")}>Browse products</button></div></main>;
  return <main className="container py-4"><h1 className="h3 fw-bold mb-4">Checkout</h1>{error && <div className="alert alert-danger">{error}</div>}<div className="row g-4"><div className="col-lg-7"><form onSubmit={submit} className="card border-0 shadow-sm"><div className="card-body"><h2 className="h5 fw-bold mb-3">Shipping details</h2><div className="row g-3">{input("name", "Full name", { minLength: 3 })}{input("phone", "Phone", { placeholder: "03XXXXXXXXX", pattern: "03[0-9]{9}" })}<div className="col-12"><label className="form-label" htmlFor="address">Address</label><input className="form-control" id="address" required placeholder="House, street, area" value={fields.address} onChange={(e) => setFields({ ...fields, address: e.target.value })} /></div><div className="col-md-6"><label className="form-label" htmlFor="city">City</label><select className="form-select" id="city" required value={fields.city} onChange={(e) => setFields({ ...fields, city: e.target.value })}><option value="">Choose...</option>{["Islamabad", "Rawalpindi", "Lahore", "Karachi", "Multan", "Peshawar", "Faisalabad"].map((city) => <option key={city}>{city}</option>)}</select></div>{input("postal", "Postal code", { pattern: "[0-9]{5}" })}</div><h2 className="h5 fw-bold mt-4 mb-3">Payment method</h2><div className="list-group"><label className="list-group-item d-flex align-items-center gap-2"><input className="form-check-input" type="radio" name="payment" value="Cash on Delivery" checked readOnly /><span><strong>Cash on Delivery</strong><small className="d-block text-body-secondary">Pay when your order arrives.</small></span></label></div><button className="btn btn-success btn-lg w-100 mt-4">Place order - {money(totals.total)}</button></div></form></div><div className="col-lg-5"><div className="card border-0 shadow-sm"><div className="card-body"><h2 className="h5 fw-bold">Your order</h2><ul className="list-group list-group-flush">{cart.map((item) => { const product = findProduct(item.id); return <li key={item.id} className="list-group-item d-flex justify-content-between px-0"><span>{product.name} <span className="text-body-secondary">x {item.qty}</span></span><span>{money(product.price * item.qty)}</span></li>; })}<li className="list-group-item d-flex justify-content-between px-0"><span>Delivery</span><span>{totals.shipping ? money(totals.shipping) : "Free"}</span></li><li className="list-group-item d-flex justify-content-between px-0 fw-bold fs-5"><span>Total</span><span>{money(totals.total)}</span></li></ul></div></div></div></div></main>;
}

export default function App() {
  const [page, setPage] = useState(() => getRoute());
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(readCart);
  const [user, setUser] = useState(readUser);
  const [reviews, setReviews] = useState(readReviews);
  const [toast, setToast] = useState("");
  const [checkoutRedirect, setCheckoutRedirect] = useState(false);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const totals = useMemo(() => { const subtotal = cart.reduce((sum, item) => sum + (findProduct(item.id)?.price ?? 0) * item.qty, 0); const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 250; return { subtotal, shipping, total: subtotal + shipping }; }, [cart]);
  useEffect(() => { localStorage.setItem("gh_cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem("gh_user", JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem("gh_reviews", JSON.stringify(reviews.slice(0, Math.max(0, reviews.length - SAMPLE_REVIEWS.length)))); }, [reviews]);
  useEffect(() => { const update = () => setPage(getRoute()); window.addEventListener("hashchange", update); return () => window.removeEventListener("hashchange", update); }, []);
  useEffect(() => { if (page === "checkout" && !user) { setCheckoutRedirect(true); navigate("login"); } else if (page !== "login") setCheckoutRedirect(false); }, [page, user]);
  useEffect(() => { const titles = { home: "GadgetHub", cart: "Your cart", checkout: "Checkout", login: "Log in", signup: "Sign up" }; document.title = `${titles[page] ?? "Page not found"} | GadgetHub`; }, [page]);
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(""), 2500); return () => window.clearTimeout(timeout); }, [toast]);
  function navigate(target) { const safeTarget = ROUTES.includes(target) ? target : "home"; window.location.hash = safeTarget === "home" ? "/" : `/${safeTarget}`; if (getRoute() === safeTarget) setPage(safeTarget); }
  function addToCart(id) { const product = findProduct(id); if (!product) return; if (cart.find((item) => item.id === id)?.qty >= 10) { setToast(`Maximum quantity for ${product.name} is 10.`); return; } setCart((items) => { const existing = items.find((item) => item.id === id); return existing ? items.map((item) => item.id === id ? { ...item, qty: Math.min(10, item.qty + 1) } : item) : [...items, { id, qty: 1 }]; }); setToast(`${product.name} added to cart.`); }
  function changeQty(id, qty) { if (qty <= 0) { setCart((items) => items.filter((item) => item.id !== id)); return; } setCart((items) => items.map((item) => item.id === id ? { ...item, qty: Math.min(10, Math.max(1, qty)) } : item)); }
  async function hashPassword(text) { const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join(""); }
  async function login(email, password) { const normalized = email.trim().toLowerCase(); const hash = await hashPassword(password); const found = readStorage("gh_users", []).find((item) => item.email === normalized && item.password === hash); if (!found) return { error: "Wrong email or password." }; setUser({ name: found.name, email: found.email }); return {}; }
  async function signup(values) { const email = values.email.trim().toLowerCase(); const users = readStorage("gh_users", []); if (users.some((item) => item.email === email)) return { error: "An account with this email already exists. Please log in." }; const account = { name: values.name.trim(), email, password: await hashPassword(values.password) }; localStorage.setItem("gh_users", JSON.stringify([...users, account])); setUser({ name: account.name, email }); return {}; }
  function submitReview(item) { setReviews((items) => [item, ...items]); }
  function placeOrder({ id, fields }) { localStorage.setItem("gh_orders", JSON.stringify([...readStorage("gh_orders", []), { id, user: user.email, items: cart, total: totals.total, payment: fields.payment, city: fields.city, date: new Date().toISOString() }])); setCart([]); }
  function logout() { setUser(null); navigate("home"); }
  const next = checkoutRedirect ? "checkout" : "";
  return <><Navbar page={page} user={user} cartCount={count} cartTotal={totals.total} navigate={navigate} onLogout={logout} search={search} setSearch={setSearch} category={category} setCategory={setCategory} />
    <div key={page} className="route-view">
      {page === "home" && <HomePage category={category} setCategory={setCategory} addToCart={addToCart} reviews={reviews} user={user} submitReview={submitReview} toast={toast} search={search} setSearch={setSearch} />}
      {page === "cart" && <CartPage cart={cart} changeQty={changeQty} removeItem={(id) => setCart((items) => items.filter((item) => item.id !== id))} clearCart={() => { if (window.confirm("Remove all items from your cart?")) setCart([]); }} totals={totals} count={count} navigate={navigate} />}
      {page === "checkout" && user && <CheckoutPage cart={cart} totals={totals} user={user} onPlaceOrder={placeOrder} navigate={navigate} />}
      {(page === "login" || page === "signup") && <AuthPage mode={page} onLogin={login} onSignup={signup} navigate={navigate} next={next} />}
      {!ROUTES.includes(page) && <main className="container py-5"><div className="empty-state"><i className="bi bi-signpost-split" /><h1>Page not found</h1><p>That page doesn’t exist or may have moved.</p><button className="btn btn-primary" onClick={() => navigate("home")}>Back to home</button></div></main>}
    </div>
    <Footer />
  </>;
}
