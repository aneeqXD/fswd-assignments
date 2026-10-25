// The original Lab 3 catalogue and sample reviews, now stored on the server.
function seedData() {
  const createdAt = new Date().toISOString();
  return {
    version: 1,
    nextIds: { products: 9, users: 1, reviews: 4, orders: 1 },
    products: [
      { id: 1, name: 'Wireless Headphones', category: 'Audio', price: 7499, icon: 'bi-headphones', color: '#e7f0ff', rating: 4.5 },
      { id: 2, name: 'Bluetooth Speaker', category: 'Audio', price: 4999, icon: 'bi-speaker', color: '#fff1e6', rating: 4.2 },
      { id: 3, name: 'Smart Watch', category: 'Wearables', price: 9999, icon: 'bi-smartwatch', color: '#e9fbf0', rating: 4.6 },
      { id: 4, name: 'Fitness Band', category: 'Wearables', price: 3499, icon: 'bi-heart-pulse', color: '#ffe9ec', rating: 4.0 },
      { id: 5, name: 'Mechanical Keyboard', category: 'Accessories', price: 8999, icon: 'bi-keyboard', color: '#f1ecff', rating: 4.7 },
      { id: 6, name: 'Wireless Mouse', category: 'Accessories', price: 2299, icon: 'bi-mouse', color: '#eaf7fb', rating: 4.3 },
      { id: 7, name: 'Power Bank 20000mAh', category: 'Accessories', price: 4599, icon: 'bi-battery-charging', color: '#fffbe6', rating: 4.4 },
      { id: 8, name: 'Action Camera', category: 'Cameras', price: 18999, icon: 'bi-camera', color: '#eef0f3', rating: 4.5 },
    ],
    reviews: [
      { id: 1, productId: 1, name: 'Hamza Ali', rating: 5, text: 'Great sound and the battery lasts all week. Delivered to Lahore in 2 days.', userId: null, owner: null, createdAt },
      { id: 2, productId: 3, name: 'Sara Khan', rating: 4, text: 'Looks premium and tracks steps well. Strap could be softer.', userId: null, owner: null, createdAt },
      { id: 3, productId: 5, name: 'Usman Raza', rating: 5, text: 'Typing feels amazing. Cash on Delivery made ordering easy.', userId: null, owner: null, createdAt },
    ],
    users: [],
    sessions: [],
    carts: [],
    orders: [],
  };
}

module.exports = { seedData };
