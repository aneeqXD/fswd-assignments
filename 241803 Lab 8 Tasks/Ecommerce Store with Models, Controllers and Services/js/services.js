/* Storage and business services for the browser-based GadgetHub demo. */
(function (global) {
  "use strict";

  const { Product, CartItem, User, Review, Order } = global.GadgetHub.Models;
  const productData = [
    { id: 1, name: "Wireless Headphones", category: "Audio", price: 7499, icon: "bi-headphones", color: "#e7f0ff", rating: 4.5 },
    { id: 2, name: "Bluetooth Speaker", category: "Audio", price: 4999, icon: "bi-speaker", color: "#fff1e6", rating: 4.2 },
    { id: 3, name: "Smart Watch", category: "Wearables", price: 9999, icon: "bi-smartwatch", color: "#e9fbf0", rating: 4.6 },
    { id: 4, name: "Fitness Band", category: "Wearables", price: 3499, icon: "bi-heart-pulse", color: "#ffe9ec", rating: 4.0 },
    { id: 5, name: "Mechanical Keyboard", category: "Accessories", price: 8999, icon: "bi-keyboard", color: "#f1ecff", rating: 4.7 },
    { id: 6, name: "Wireless Mouse", category: "Accessories", price: 2299, icon: "bi-mouse", color: "#eaf7fb", rating: 4.3 },
    { id: 7, name: "Power Bank 20000mAh", category: "Accessories", price: 4599, icon: "bi-battery-charging", color: "#fffbe6", rating: 4.4 },
    { id: 8, name: "Action Camera", category: "Cameras", price: 18999, icon: "bi-camera", color: "#eef0f3", rating: 4.5 }
  ].map((data) => new Product(data));

  const storage = {
    get(key, fallback) {
      try {
        const value = global.localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      global.localStorage.setItem(key, JSON.stringify(value));
      return value;
    },
    remove(key) {
      global.localStorage.removeItem(key);
    }
  };

  const products = {
    all: () => productData.slice(),
    find: (id) => productData.find((product) => product.id === Number(id))
  };

  const cart = {
    get: () => storage.get("gh_cart", []).map((item) => new CartItem(item)),
    set(items) {
      return storage.set("gh_cart", items.map((item) => new CartItem(item)));
    },
    add(id, qty = 1) {
      const product = products.find(id);
      if (!product) throw new Error("Product not found.");
      const items = cart.get();
      const existing = items.find((item) => item.id === product.id);
      if (existing) existing.qty = Math.min(10, existing.qty + Number(qty));
      else items.push(new CartItem({ id: product.id, qty: Math.min(10, Number(qty)) }));
      cart.set(items);
      return product;
    },
    change(id, qty) {
      const productId = Number(id);
      const items = cart.get();
      const existing = items.find((item) => item.id === productId);
      if (Number(qty) <= 0) return cart.set(items.filter((item) => item.id !== productId));
      if (!existing) return cart.set(items);
      existing.qty = Math.min(10, Math.max(1, Number(qty) || 1));
      return cart.set(items);
    },
    remove: (id) => cart.set(cart.get().filter((item) => item.id !== Number(id))),
    clear: () => cart.set([]),
    count: () => cart.get().reduce((sum, item) => sum + item.qty, 0),
    totals() {
      const subtotal = cart.get().reduce((sum, item) => {
        const product = products.find(item.id);
        return sum + (product ? product.price * item.qty : 0);
      }, 0);
      const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 250;
      return { subtotal, shipping, total: subtotal + shipping };
    }
  };

  const users = {
    all: () => storage.get("gh_users", []).map((user) => new User(user)),
    current: () => {
      const user = storage.get("gh_user", null);
      return user ? new User(user) : null;
    },
    add(user) {
      const record = user instanceof User ? user : new User(user);
      const all = users.all();
      if (all.some((entry) => entry.email === record.email)) throw new Error("An account with this email already exists.");
      all.push(record);
      storage.set("gh_users", all);
      return record;
    },
    setCurrent: (user) => storage.set("gh_user", user instanceof User ? user.toSession() : user),
    clearCurrent: () => storage.remove("gh_user")
  };

  const auth = {
    async hashPassword(text) {
      const bytes = await global.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    },
    async authenticate(email, password) {
      const normalizedEmail = String(email || "").trim().toLowerCase();
      const hash = await auth.hashPassword(password);
      return users.all().find((user) => user.email === normalizedEmail && user.password === hash) || null;
    }
  };

  const reviews = {
    all: () => storage.get("gh_reviews", []).map((review) => new Review(review)),
    add(review) {
      const entry = review instanceof Review ? review : new Review(review);
      const all = reviews.all();
      all.unshift(entry);
      storage.set("gh_reviews", all);
      return entry;
    }
  };

  const orders = {
    all: () => storage.get("gh_orders", []).map((order) => new Order(order)),
    add(order) {
      const entry = order instanceof Order ? order : new Order(order);
      const all = orders.all();
      all.push(entry);
      storage.set("gh_orders", all);
      return entry;
    },
    createId: () => "GH-" + Math.floor(100000 + Math.random() * 900000)
  };

  global.GadgetHub.Services = { storage, products, cart, users, auth, reviews, orders };
})(window);
