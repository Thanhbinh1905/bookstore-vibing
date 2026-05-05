# FRONTEND KNOWLEDGE BASE

## OVERVIEW
Vue 3 app using Vite, Composition API, Vue Router, Pinia, native fetch, CSS tokens, persisted dark mode, and strict `/client` + `/admin` route separation.

## STRUCTURE
```
frontend/
├── index.html           # Vite HTML entry
├── vite.config.js       # Vite dev server + API proxy
├── src/
│   ├── api/             # backend API client
│   ├── components/      # client-only and admin-only UI components
│   ├── layouts/         # separate ClientLayout and AdminLayout
│   ├── pages/           # route-level screens grouped by client/admin
│   ├── router/          # hash router config
│   ├── stores/          # Pinia stores
│   └── styles/          # global design system tokens
└── package.json         # Vite scripts and Vue dependencies
```

## WHERE TO LOOK
| Task | Location | Notes |
|------|----------|-------|
| App mount | `src/main.js` | Creates Vue app with Pinia and router |
| Client shell | `src/layouts/client/ClientLayout.vue` | Storefront nav, cart badge, theme toggle |
| Admin shell | `src/layouts/admin/AdminLayout.vue` | Seller sidebar and operational navigation |
| Route table | `src/router/index.js` | Hash history; `/` redirects to `/client`; RBAC guards protect `/client/*` and `/admin/*` |
| Client browsing | `src/pages/client/ClientCatalogPage.vue`, `src/pages/client/ClientBookDetailPage.vue` | Fetches `/books`, search/sort, cart add |
| Client checkout | `src/pages/client/ClientCartPage.vue`, `src/pages/client/ClientCheckoutPage.vue` | Cart editing, authenticated order submit |
| Client account | `src/pages/client/ClientLoginPage.vue`, `src/pages/client/ClientRegisterPage.vue`, `src/pages/client/ClientProfilePage.vue`, `src/pages/client/ClientOrdersPage.vue` | Auth, local profile, local order history |
| Admin operations | `src/pages/admin/*` | Dashboard, orders, products, customers, finance, suppliers, notifications |
| Shared data state | `src/stores/*.js` | Pinia stores for books/cart/theme/client auth/admin auth/orders/admin ops |

## CONVENTIONS
- Use Vue 3 Composition API with `<script setup>`.
- Keep hash routing unless backend static fallback is redesigned.
- Keep Client and Admin routes/layouts/components separate. Client UI lives under `components/client` and `pages/client`; Admin UI lives under `components/admin` and `pages/admin`.
- API paths stay relative and are proxied in `vite.config.js`.
- Global visual system lives in `src/styles/main.css`; use CSS custom properties instead of per-page ad hoc colors.
- State belongs in Pinia stores; route-level pages orchestrate store/API actions.
- Product name is `QB BookStore`; there is no Home page. `/` redirects to `/client`.

## API CONTRACTS
- `vite.config.js` proxies relative API calls to `API_PROXY_TARGET` or `http://localhost:3030`.
- Books list/detail/search expect `_id`, `image_src`, `title`, `author`, `price`, `isbn_13`, `publisher`, `publish_date`, `pages`.
- Cart items use `id`, `imgSrc`, `title`, `author`, `price`, `orderQuantity`.
- Order submit posts `{ id, orderBooks, totalMoney }` to `/order` with `Authorization: JWT <token>`.
- Client sign-in stores `qbClientToken` and `qbClientUserID`; admin sign-in stores `qbAdminToken` and `qbAdminID`.

## ANTI-PATTERNS
- Do not introduce a non-Vue frontend stack.
- Do not add a Home route; `/` redirects to `/client`.
- Do not merge Client/Admin auth state or layouts.
- Do not bypass cart store persistence when changing cart behavior.
- Do not assume backend returns frontend-friendly camelCase; many fields are snake_case from Mongo models.

## COMMANDS
```bash
npm start
npm run build
npm run preview
```

## NOTES
- No frontend test runner is configured after the Vue rewrite.
- Dark mode preference persists in `localStorage` under `qb-theme`.
- Cart persists in `localStorage` under `qb-cart`.
