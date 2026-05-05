# QB BookStore

QB BookStore is a modern bookstore app with a Vue 3 frontend, ExpressJS API, and MongoDB database.

The frontend was rebuilt from scratch with Vite, Vue Router, Pinia, a responsive design system, persisted dark mode, and separated Client/Admin panels.

The backend remains an Express/Mongoose API for books, user auth, admin auth, and orders.

## Run end-to-end with Docker Compose

Prerequisite: Docker Desktop or Docker Engine with Docker Compose v2.

```bash
docker compose up --build
```

Seed sample books and demo accounts:

```bash
docker compose exec backend npm run seed
```

Then open:

- Client storefront: [http://localhost:3000/#/client/books](http://localhost:3000/#/client/books)
- Admin panel: [http://localhost:3000/#/admin/login](http://localhost:3000/#/admin/login)
- Backend API: [http://localhost:3030/books](http://localhost:3030/books)
- MongoDB: `mongodb://localhost:27017/qb_bookstore`

Compose starts three services:

- `frontend`: Vite Vue dev server on port `3000`
- `backend`: Express API on port `3030`
- `mongodb`: local MongoDB with persistent Docker volume `mongodb_data`

The local Docker environment uses development secrets in `docker-compose.yml` and stores MongoDB data in a named volume. To reset local data, run `docker compose down -v`.

Demo credentials after seeding:

- User: `user@qb-bookstore.local` / `User123!`
- Admin: `admin@qb-bookstore.local` / `Admin123!`
# bookstore-vibing
