# Lab 7 - Task 2: GadgetHub Persistent API

The supplied Lab 3 store now uses a Node.js REST API for its products, accounts, shopping carts, reviews, and orders. The interface uses graphite surfaces, lime accents, responsive layouts, and local vector product illustrations. The collection supports category filters, search, and sorting. Data is saved in `data/store.json` using `node:fs/promises`, following the teaching pack's JSON-file persistence approach.

## Run the store

Use Node.js 20 or newer. From the lab's main folder:

```powershell
node ".\Task 2 - Ecommerce Store\server.js"
```

Or open this folder in a terminal and run:

```powershell
npm start
```

If PowerShell blocks the `npm.ps1` launcher, use `npm.cmd start` or `node server.js` instead.

Open **http://localhost:3005**. Open the pages through this server so their API requests and session cookies work. No dependency installation is needed. Task 1 continues to use port 3004.

The first start creates `data/store.json` with the eight original products and three sample reviews. Accounts, password hashes, session records, carts, and orders are saved there too. Stopping and restarting the server preserves the data. Browser cookies identify the current guest or account; authentication cookies last seven days. Existing Lab 3 browser-local data is not imported; create an account through the updated signup page.

## API endpoints

Base URL: `http://localhost:3005`. Send `Content-Type: application/json` for requests containing JSON. Postman and the browser retain the `gh_session` cookie between requests. Use the same host consistently, for example `localhost` throughout.

| Module | Method | Endpoint | Behavior |
| --- | --- | --- | --- |
| Health | GET | `/api/health` | Check the API and database |
| Products | GET | `/api/products` | List products; optional `category` and `q` filters |
| Products | GET | `/api/products/:id` | Read one product |
| Products | POST | `/api/products` | Create a product; admin token required |
| Products | PUT | `/api/products/:id` | Replace a product; admin token required |
| Products | PATCH | `/api/products/:id` | Update selected fields; admin token required |
| Products | DELETE | `/api/products/:id` | Delete a product; admin token required |
| Categories | GET | `/api/categories` | List distinct product categories |
| Accounts | POST | `/api/auth/signup` | Register and log in |
| Accounts | POST | `/api/auth/login` | Log in |
| Accounts | GET | `/api/auth/me` | Current public user, or `null` |
| Accounts | POST | `/api/auth/logout` | End the current session |
| Cart | GET | `/api/cart` | Read the guest/account cart and totals |
| Cart | POST | `/api/cart/items` | Add a product or increase its quantity |
| Cart | PATCH | `/api/cart/items/:productId` | Set quantity |
| Cart | DELETE | `/api/cart/items/:productId` | Remove one product |
| Cart | DELETE | `/api/cart` | Clear the cart |
| Reviews | GET | `/api/reviews` | List reviews; optional `productId` filter |
| Reviews | GET | `/api/reviews/:id` | Read one review |
| Reviews | POST | `/api/reviews` | Create a guest/account review |
| Reviews | PATCH | `/api/reviews/:id` | Edit your own review |
| Reviews | DELETE | `/api/reviews/:id` | Delete your own review |
| Orders | POST | `/api/orders` | Place an order from your cart; login required |
| Orders | GET | `/api/orders` | List your orders; login required |
| Orders | GET | `/api/orders/:id` | Read your order; login required |
| Orders | PATCH | `/api/orders/:id` | Cancel your placed order; login required |

## Example requests

1. `POST /api/auth/signup`:

```json
{"name":"Ali Ahmed","email":"ali@example.com","password":"secret123"}
```

Signup returns a public user and sets an HttpOnly session cookie. Emails are case-insensitive and must be unique. Names need at least three characters; passwords need 6-128 characters. Passwords are salted and hashed with `scrypt` on the server; password hashes are never returned by the API.

2. `POST /api/cart/items`:

```json
{"productId":1,"qty":1}
```

Cart requests return `items` with product details, `count`, `subtotal`, `shipping`, and `total`. Quantities are integers from 1 to 10 per product. Signing in merges a guest cart with the account cart, up to that limit. Account carts remain saved after logout.

3. `PATCH /api/cart/items/1`:

```json
{"qty":2}
```

4. `POST /api/orders`:

```json
{
  "fullName": "Ali Ahmed",
  "phone": "03001234567",
  "address": "House 12, Main Street",
  "city": "Lahore",
  "postal": "54000",
  "payment": "Cash on Delivery"
}
```

The server uses its saved prices and cart quantities to calculate totals. Delivery costs Rs 250 below Rs 10,000 and is free from Rs 10,000 onward. An order saves product names/prices, shipping details, totals, and a sequential ID such as `GH-1`; its cart is cleared in the same database update. Supported cities match the checkout page. Phone numbers follow `03XXXXXXXXX`, and postal codes contain five digits.

Payment choices are recorded as preferences. This lab does not process payments; every order starts with `paymentStatus: "unpaid"`, including Card and JazzCash / Easypaisa selections.

5. `PATCH /api/orders/GH-1`:

```json
{"status":"cancelled"}
```

6. `POST /api/reviews`:

```json
{"name":"Ali Ahmed","productId":1,"rating":5,"text":"Excellent headphones and quick delivery."}
```

Reviews require an existing product, an integer rating from 1 to 5, and 10-2000 characters of text. Only the author session or author account can edit/delete a review. The original sample reviews cannot be edited by customers. Names and review text are escaped when shown in the pages.

7. `POST /api/auth/login`:

```json
{"email":"ali@example.com","password":"secret123"}
```

## Catalogue CRUD in Postman

The storefront reads the catalogue publicly. To enable catalogue changes, start the server with an admin token of your choice:

```powershell
cd ".\Task 2 - Ecommerce Store"
$env:ADMIN_TOKEN = "replace-with-your-own-long-token"
npm start
```

For product POST/PUT/PATCH/DELETE requests, send `Authorization: Bearer YOUR_TOKEN`. No token is exposed to the browser. Without a configured matching token, catalogue writes return 403.

`POST /api/products` example:

```json
{"name":"USB Cable","category":"Accessories","price":499,"icon":"bi-usb-symbol","color":"#eef0f3","rating":4}
```

`name`, `category`, and `price` are required for POST/PUT. Optional fields default to `icon: "bi-box-seam"`, `color: "#eef0f3"`, and `rating: 0`. PATCH accepts selected fields. Prices are numbers from 0 to 10,000,000 with at most two decimal places. Deleting a product removes its cart entries and reviews while preserving historical order snapshots.

Import `postman/GadgetHub.postman_collection.json`. Set the collection's `adminToken` variable to match the server if testing catalogue changes. The collection captures IDs returned by product/review/order creation. For checkout, run signup/login and add a cart item first. Repeating signup with the same email returns 409; use login afterward.

## Persistence and errors

- JSON writes are serialized and saved to a temporary file before an atomic rename, so simultaneous requests in this server do not lose updates. Run one server process per database file.
- Generated IDs remain saved and are not reused after deletion. A malformed database produces an error instead of being silently replaced.
- The server serves only the store's public HTML, CSS, and browser JavaScript. Database files and backend source cannot be downloaded through it.
- Error responses use `{"error":"message"}`. Status codes include 400 for invalid input, 401 for login required/invalid credentials, 403 for missing permission, 404 for missing resources, 405 for unsupported methods, 409 for conflicts, 413 for bodies over 64 KiB, and 415 for non-JSON bodies.
- Bootstrap, its icons, and the Google Fonts stylesheet need an internet connection. Product illustrations are local SVG graphics, and system fonts provide a fallback.

## Files

| File | Purpose |
| --- | --- |
| `server.js` | Initialize the database and start port 3005 |
| `app.js` | REST endpoints and public file serving |
| `store.js` | Queued JSON-file persistence |
| `auth.js` | Password hashing, sessions, and cart ownership |
| `validate.js` | Request validation |
| `seed.js` | Original products and sample reviews |
| `js/app.js` | Shared browser API client and cart/auth helpers |
| `js/art.js` | Local vector product illustrations |
| `js/home.js` | Collection filters, search, sorting, and reviews |
| `postman/GadgetHub.postman_collection.json` | Ready-to-import API requests |
