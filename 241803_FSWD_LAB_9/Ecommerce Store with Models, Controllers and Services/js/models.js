/* Domain models for GadgetHub. */
(function (global) {
  "use strict";

  const models = {};

  models.Product = class Product {
    constructor({ id, name, category, price, icon, color, rating }) {
      Object.assign(this, { id, name, category, price, icon, color, rating });
    }
  };

  models.CartItem = class CartItem {
    constructor({ id, qty }) {
      this.id = Number(id);
      this.qty = Number(qty);
    }
  };

  models.User = class User {
    constructor({ name, email, password }) {
      this.name = String(name || "").trim();
      this.email = String(email || "").trim().toLowerCase();
      if (password !== undefined) this.password = password;
    }

    toSession() {
      return { name: this.name, email: this.email };
    }
  };

  models.Review = class Review {
    constructor({ name, product, rating, text }) {
      Object.assign(this, {
        name: String(name || "").trim(),
        product: String(product || ""),
        rating: Number(rating),
        text: String(text || "").trim()
      });
    }
  };

  models.Order = class Order {
    constructor({ id, user, items, total, payment, city, date }) {
      Object.assign(this, {
        id: String(id),
        user: String(user || "").toLowerCase(),
        items: items.map((item) => new models.CartItem(item)),
        total: Number(total),
        payment: String(payment || ""),
        city: String(city || ""),
        date: date || new Date().toISOString()
      });
    }
  };

  global.GadgetHub = global.GadgetHub || {};
  global.GadgetHub.Models = models;
})(window);
