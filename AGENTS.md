# PROJECT KNOWLEDGE BASE

**Generated:** 2026-05-01
**Commit:** 00d65fb
**Branch:** master

## OVERVIEW
QB BookStore is a small bookstore split into two independent packages: a Vue 3/Vite frontend and an Express/Mongoose backend. Treat `frontend/` and `backend/` as the real workspace roots; the repository root has shared docs, Docker Compose, and lockfile context.

## STRUCTURE
```
qb_bookstore/
├── frontend/        # Vue 3/Vite app: routes, components, Pinia state, design system
├── backend/         # Express API: route/controller/model layers, MongoDB connection
├── docker-compose.yml # frontend/backend/mongodb local stack
├── README.md        # Docker/demo overview
└── package-lock.json # root lockfile without root package.json
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Client bootstrap | `frontend/src/main.js` | Creates Vue app with Pinia and router |
| Client/Admin routes | `frontend/src/router/index.js` | Hash history; `/` redirects to `/client`; RBAC guards protect role areas |
| Layout/design system | `frontend/src/layouts/`, `frontend/src/styles/main.css` | Separate client/admin shells, dark mode toggle, tokens |
| Cart/order state | `frontend/src/stores/cart.js` | Cart items, quantity mutations, localStorage persistence |
| Auth state | `frontend/src/stores/clientAuth.js`, `frontend/src/stores/adminAuth.js` | Separate user/admin token state |
| Book state/API normalization | `frontend/src/stores/books.js`, `frontend/src/api/client.js` | Fetches backend routes and maps snake_case book fields |
| Server bootstrap | `backend/bin/www` | Loads dotenv, starts HTTP server, default port `3030` |
| Express setup | `backend/app.js` | Mongo connect, middleware, CORS, static serving, route mounts |
| API routes | `backend/routes/` | Resource routes; naming is inconsistent but mounted in `app.js` |
| API behavior | `backend/controllers/` | Mongoose queries, auth responses, order persistence |
| Data shapes | `backend/models/` | Mongoose schemas for books/users/admins/orders |
| Demo seed data | `backend/scripts/seed.js` | Idempotent books/user/admin seed for local Mongo |

## CODE MAP
| Symbol | Type | Location | Role |
|--------|------|----------|------|
| `ClientLayout` / `AdminLayout` | Vue components | `frontend/src/layouts/` | Strictly separated storefront and seller shells |
| `useCartStore` | Pinia store | `frontend/src/stores/cart.js` | Cart source of truth |
| `useClientAuthStore` / `useAdminAuthStore` | Pinia stores | `frontend/src/stores/*Auth.js` | Separate session sources of truth |
| `useThemeStore` | Pinia store | `frontend/src/stores/theme.js` | Persisted light/dark mode |
| `authorizationToken` | Express middleware | `backend/routes/ordersRouter.js` | User JWT guard for `/order` |
| `authorizationAdminToken` | Express middleware | `backend/routes/adminsRoutes.js` | Admin JWT guard for `/admin/orders` |
| `all_books` / `book_details` / `search_book_title` | Controller exports | `backend/controllers/booksController.js` | Book API response contracts |
| `validateUser` / `validateAdmin` | Controller exports | `backend/controllers/*Controller.js` | Auth response contract: `{ signInStatus, token, id }` |
| `OrdersSchema` | Mongoose schema | `backend/models/ordersModel.js` | Invoice shape; populates `userID` for admin UI |

## CONVENTIONS
- No root `package.json`; run commands from `frontend/` or `backend/`.
- Frontend uses Vue 3 Composition API and ES modules; backend uses CommonJS.
- Imports are relative. No `@/` or `src/` aliases found.
- Frontend routing uses `createWebHashHistory`; do not switch to web history without adding safe SPA fallback serving.
- Frontend API calls use relative URLs through `frontend/vite.config.js` proxy to `API_PROXY_TARGET` or `http://localhost:3030`.
- Backend env vars observed: `MONGODB_CONNECTION_URL`, `SERVER_DOMAIN`, `USER_SECRET_KEY`, `ADMIN_SECRET_KEY`, `PORT`.
- Code style is mixed but mostly 2-space indentation, semicolons, double quotes.

## ANTI-PATTERNS (THIS PROJECT)
- Do not add generic monorepo commands at root; there is no root app manifest.
- Do not use the commented `app.get("/*")` fallback in `backend/app.js`; the comment says it breaks frontend data fetches.
- Do not reintroduce a non-Vue frontend stack; frontend is Vue 3/Vite/Pinia.
- Do not add a Home page; product starts at `/client`.
- Client sessions use `qbClientToken`/`qbClientUserID`; admin sessions use `qbAdminToken`/`qbAdminID`.
- Do not rename API fields without updating both sides: frontend expects Mongo `_id`, `image_src`, and cart `id`; backend order schema uses `bookID`.
- Ignore `.git/hooks/*` TODO comments; they are template noise, not repo policy.

## UNIQUE STYLES
- Frontend pages live under `frontend/src/pages/client` and `frontend/src/pages/admin`; reusable parts are grouped by domain under `frontend/src/components/client` and `frontend/src/components/admin`.
- UI styling uses one tokenized CSS system in `frontend/src/styles/main.css`.
- Dark mode persists under `qb-theme`; cart persists under `qb-cart`.
- Backend route filenames vary: `booksRoutes.js`, `usersRoutes.js`, `ordersRouter.js`, `adminsRoutes.js`; follow existing names when editing.
- Express generator leftovers remain (`routes/users.js`, Jade views, backend public CSS); API code is in the newer route/controller/model files.

## COMMANDS
```bash
# frontend
npm start        # from frontend/
npm run build    # from frontend/

# backend
npm start        # from backend/; node ./bin/www
npm run devstart # from backend/; nodemon ./bin/www
npm run seed     # from backend/; seed demo books/user/admin
```

## NOTES
- LSP was unavailable during generation because `typescript-language-server` was not installed; codemap came from AST-grep and direct source reads.
- Dockerfiles and `docker-compose.yml` exist for local frontend/backend/mongodb execution.
- No frontend test runner is configured after the Vue rewrite; backend has no test script.
- Demo credentials after seed: `user@qb-bookstore.local` / `User123!`, `admin@qb-bookstore.local` / `Admin123!`.
