// Lab 7 - Task 2: serve the Lab 3 store and its persistent JSON APIs.
const path = require('node:path');
const { createApp } = require('./app');
const { createStore } = require('./store');

async function start() {
  const port = Number(process.env.PORT || 3005);
  const file = path.join(__dirname, 'data', 'store.json');
  await createStore(file).initialize();
  const server = createApp({ file });
  server.on('error', (error) => {
    console.error(`Cannot start GadgetHub: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`GadgetHub: http://localhost:${port}`);
    console.log(`API: http://localhost:${port}/api/products`);
    console.log(`Persistent database: ${file}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`Cannot start GadgetHub: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { start };
