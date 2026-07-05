# Fieldnote Goods — Simple E-commerce Store

A working e-commerce demo: field-journal/outdoor-goods storefront with product
listings, a shopping cart, user accounts, and order processing.

## Stack

- **Backend:** Express.js (Node.js)
- **Database:** [lowdb](https://github.com/typicode/lowdb) — an embedded JSON
  file database (`data/store.json`). No separate database server to install;
  chosen because native SQLite bindings can't compile in every sandbox. Swap
  in Postgres/MySQL/SQLite later by replacing `db.js` — every route already
  talks to `db` through a small set of calls.
- **Auth:** `express-session` (cookie sessions) + `bcryptjs` (password hashing)
- **Frontend:** Plain HTML/CSS/JavaScript (no build step, no framework) —
  every page calls the JSON API with `fetch`.

## Features

- Product catalog with category filter + search (`/`)
- Product detail page with quantity picker (`/product.html?id=...`)
- Session-based shopping cart, persists across pages (`/cart.html`)
- Registration & login (`/register.html`, `/login.html`)
- Checkout with shipping address, tax + shipping calculation, stock check
  and decrement (`/checkout.html`)
- Order confirmation and order history, scoped to the logged-in user
  (`/order-confirmation.html`, `/orders.html`)

## Getting started

```bash
npm install
npm run seed     # populates data/store.json with 8 starter products
npm start        # runs on http://localhost:3000
```

Then open **http://localhost:3000** in a browser.

Re-run `npm run seed` any time to reset the product catalog (this also
resets stock counts, but does not touch existing user accounts or orders).

Prices are in Indian Rupees (₹). Checkout applies 18% GST and charges ₹550
shipping (free over ₹6,000).

## Project layout

```
server.js              Express app: all API routes (auth, products, cart, orders)
db.js                  Database connection + schema defaults
seed.js                Sample product data
data/store.json        The database file (created on first run)
public/
  index.html           Product catalog / homepage
  product.html          Product detail page
  cart.html             Shopping cart
  checkout.html         Checkout form
  order-confirmation.html
  orders.html            Order history (requires login)
  login.html / register.html
  css/style.css          Shared design system
  js/api.js              Shared fetch helpers + header state
```

## API reference

| Method | Route                     | Description                          |
|--------|----------------------------|---------------------------------------|
| GET    | /api/products               | List products (`?category=`, `?q=`)  |
| GET    | /api/products/categories    | Distinct category list                |
| GET    | /api/products/:id           | Single product                        |
| POST   | /api/auth/register           | Create account, starts session        |
| POST   | /api/auth/login               | Log in, starts session                |
| POST   | /api/auth/logout              | End session                           |
| GET    | /api/auth/me                   | Current logged-in user (or null)      |
| GET    | /api/cart                       | Current session's cart                |
| POST   | /api/cart/add                    | Add item to cart                      |
| POST   | /api/cart/update                  | Set quantity for an item              |
| POST   | /api/cart/remove                   | Remove an item                        |
| POST   | /api/cart/clear                     | Empty the cart                        |
| POST   | /api/orders (auth required)          | Place an order from the cart          |
| GET    | /api/orders (auth required)           | List the logged-in user's orders      |
| GET    | /api/orders/:id (auth required)        | Single order                          |

## Notes on production-readiness

This is a demo/starter, not a production checklist. Before shipping for real:

- Move the session `secret` in `server.js` into an environment variable.
- Set `cookie.secure = true` behind HTTPS, and consider a proper session
  store (Redis, Postgres) instead of the default in-memory store.
- Swap lowdb for a real relational database once concurrent writes matter.
- Add real payment processing (e.g. Stripe) — checkout currently just
  records the order and decrements stock.
- Add input validation/rate limiting on the auth routes.
