# BACKEND KNOWLEDGE BASE

## OVERVIEW
Express 4 API with Mongoose models, JWT auth, bcryptjs password hashing, CORS by env origin, and `bin/www` server bootstrap.

## STRUCTURE
```
backend/
├── app.js          # Express app, Mongo connection, route mounts
├── bin/www         # dotenv + HTTP server + PORT fallback
├── routes/         # API route modules
├── controllers/    # Mongoose queries and response payloads
├── models/         # Mongoose schemas
├── public/         # Express scaffold static assets
└── views/          # Jade scaffold leftovers
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| Server start | `bin/www` | Loads dotenv; defaults to port `3030` |
| App wiring | `app.js` | Connects Mongo, static build/public, CORS, route mounts |
| Book API | `routes/booksRoutes.js`, `controllers/booksController.js`, `models/booksModel.js` | `/books`, `/book_details/:id`, `/book_search_title/:search_title` |
| User auth | `routes/usersRoutes.js`, `controllers/usersController.js`, `models/usersModel.js` | `/user/signup`, `/user/signin` |
| Admin auth/orders | `routes/adminsRoutes.js`, `controllers/adminsController.js`, `controllers/ordersController.js` | `/admin/signin`, `/admin/orders` |
| Order submit | `routes/ordersRouter.js`, `controllers/ordersController.js`, `models/ordersModel.js` | `/order`, user JWT guard |
| Demo seed data | `scripts/seed.js` | Upserts books, user, admin into configured MongoDB |

## ROUTE MAP
- `app.use("/books", booksRouter)` -> list/detail/search books.
- `app.use("/user", usersRouter)` -> user signup/signin.
- `app.use("/order", ordersRouter)` -> authenticated order creation.
- `app.use("/admin", adminsRouter)` -> admin signup/signin/orders.
- `app.use("/", indexRouter)` -> Express scaffold root.

## CONVENTIONS
- Backend uses CommonJS: `require`, `module.exports`, `exports.someAction`.
- Route modules call controller exports directly; controller names mix camelCase and snake_case.
- Mongoose model names are singular lowercase: `book`, `user`, `admin`, `order`.
- Auth controllers sign JWTs with `expiresIn: "1h"` and return `{ signInStatus: "success", token, id }`.
- JWT headers use scheme `JWT`, matching `ExtractJwt.fromAuthHeaderWithScheme("jwt")`.
- Required env vars: `MONGODB_CONNECTION_URL`, `SERVER_DOMAIN`, `USER_SECRET_KEY`, `ADMIN_SECRET_KEY`; optional `PORT`.

## DATA SHAPES
- `booksModel` fields: `title`, `author`, `price`, `image_src`, `book_detail_src`, `isbn_13`, `publisher`, `publish_date`, `pages`.
- `usersModel` / `adminsModel`: `name`, unique validated `email`, hashed `password`.
- `ordersModel`: `userID` ref to `user`, `orderBooks` array, `totalMoney`, timestamps.
- Frontend sends cart item `id`; order schema declares nested `bookID`. Treat this as a contract risk before changing invoice/order logic.

## ANTI-PATTERNS
- Do not enable the commented `app.get("/*")` fallback in `app.js`; existing comment says it prevents frontend data fetching.
- Do not treat `routes/users.js` as the real user auth route; `usersRoutes.js` is mounted at `/user`.
- Do not assume route filename suffixes are consistent; preserve the mounted imports in `app.js`.
- Do not add backend tests under an assumed framework; no backend test script/config exists.

## COMMANDS
```bash
npm start
npm run devstart
npm run serverstart # Windows-style SET DEBUG helper
npm run seed        # idempotent local demo data
```

## NOTES
- `serverstart` uses `SET DEBUG=backend:* & ...`, so it is Windows-specific.
- Backend serves static assets from `backend/build` if present; local development uses the separate Vite frontend service.
- Jade views and `public/stylesheets/style.css` are Express generator remnants, not the main API surface.
- Seeded demo credentials: `user@qb-bookstore.local` / `User123!`, `admin@qb-bookstore.local` / `Admin123!`.
