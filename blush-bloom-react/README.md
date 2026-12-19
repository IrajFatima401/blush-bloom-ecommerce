# Maison Blush & Bloom — Botanical Atelier (Lab 11 & Lab 12 Full-Stack React Frontend)

Editorial React e-commerce storefront connected end-to-end to the **NestJS + TypeORM + PostgreSQL** backend (`blush-bloom-nest`).

---

## 1. Full-Stack Connectivity (`src/api/client.js` & `src/context/StoreContext.jsx`)

- **Live Catalog & SQL Filtering (`GET /api/categories`, `GET /api/products`)**: Category selection, debounced search (`useDebounce`), price-ceiling slider, and sorting execute live PostgreSQL queries.
- **Persistent PostgreSQL Cart (`GET/POST/PATCH/DELETE /api/cart/*`)**: Adding products (with edition variants & extra pricing), incrementing/decrementing quantity, removing items, clearing the bag, and applying/removing promo codes (`BLOOM10`, `ATELIER15`) persist directly in PostgreSQL.
- **Transactional Checkout (`POST /api/orders`)**: Submitting the Checkout form inside `BagDrawer.jsx` commits an atomic TypeORM transaction creating `orders` + `order_items` and clearing `cart_items`.
- **Order Tracker & Admin Studio (`OrdersAdminDrawer.jsx`)**:
  - Track any order by ID via `GET /api/orders/:id`.
  - Admin Studio demonstrates NestJS `RolesGuard` (`x-role: admin` toggle) for `POST /api/products`, `DELETE /api/products/:id`, `GET /api/orders`, `PATCH /api/orders/:id/status`, and `GET /api/newsletter/subscribers`.
- **Live Reviews & Newsletter (`GET/POST /api/reviews`, `POST /api/newsletter/subscribe`)**: Validated via NestJS `ValidationPipe` and persisted in PostgreSQL.
- **Live API & State Inspector (`StateInspector.jsx`)**: Displays real-time HTTP requests (`METHOD /api/...`, HTTP status, `x-request-id`, `x-response-time`) alongside React Context & Reducer state.

---

## 2. How to Run

1. Start `blush-bloom-nest` on port `3000` (with PostgreSQL running).
2. Start the React Vite dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Open **http://localhost:5173** (or **http://localhost:3000** to view the production bundle served directly by NestJS).
