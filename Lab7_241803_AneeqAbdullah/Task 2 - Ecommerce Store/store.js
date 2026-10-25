// One JSON file is the persistent database for this single-process lab server.
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { seedData } = require('./seed');

function createStore(file) {
  let queue = Promise.resolve();

  async function load() {
    try {
      const data = JSON.parse(await fs.readFile(file, 'utf8'));
      if (data.version !== 1 || !data.nextIds
          || !['products', 'users', 'reviews', 'orders', 'sessions', 'carts']
            .every((key) => Array.isArray(data[key]))) {
        throw new Error('Invalid store file');
      }
      return data;
    } catch (error) {
      if (error.code === 'ENOENT') return seedData();
      // Never silently overwrite a malformed database.
      throw error;
    }
  }

  function edit(change) {
    const operation = queue.then(async () => {
      const data = await load();
      const value = change(data); // Validate and change together, before writing.
      await fs.mkdir(path.dirname(file), { recursive: true });
      const temporary = `${file}.${randomUUID()}.tmp`;
      try {
        await fs.writeFile(temporary, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
        await fs.rename(temporary, file);
      } catch (error) {
        await fs.unlink(temporary).catch(() => {});
        throw error;
      }
      return value;
    });
    // A rejected request must not prevent later writes.
    queue = operation.then(() => undefined, () => undefined);
    return operation;
  }

  async function read() {
    await queue;
    return load();
  }

  return { read, edit, initialize: () => edit(() => undefined) };
}

module.exports = { createStore };
