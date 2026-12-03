/* Controllers expose store operations to the existing page scripts. */
(function (global) {
  "use strict";

  const services = global.GadgetHub.Services;
  const cartController = {
    get: () => services.cart.get(),
    add: (id, qty) => services.cart.add(id, qty),
    change: (id, qty) => services.cart.change(id, qty),
    remove: (id) => services.cart.remove(id),
    clear: () => services.cart.clear(),
    count: () => services.cart.count(),
    totals: () => services.cart.totals()
  };
  const authController = {
    getUsers: () => services.users.all(),
    currentUser: () => services.users.current(),
    hashPassword: (text) => services.auth.hashPassword(text),
    authenticate: (email, password) => services.auth.authenticate(email, password),
    createUser: (data) => services.users.add(data),
    setCurrentUser: (user) => services.users.setCurrent(user),
    logout: () => services.users.clearCurrent()
  };
  const reviewController = {
    getAll: () => services.reviews.all(),
    add: (data) => services.reviews.add(data)
  };
  const orderController = {
    getAll: () => services.orders.all(),
    place: (data) => services.orders.add(data),
    createId: () => services.orders.createId()
  };

  global.GadgetHub.Controllers = { cart: cartController, auth: authController, reviews: reviewController, orders: orderController };
})(window);
