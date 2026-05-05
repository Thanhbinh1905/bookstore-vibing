# QB BookStore Frontend Redesign — Phase 1 Plan

Generated: 2026-05-02  
Scope: Planning only. No implementation has started.

## Objective

Refactor the Vue 3 frontend into a production-ready e-commerce system with strict Client/Admin separation, correct order synchronization, reliable admin operations, Vietnamese localization, RBAC, auditability, analytics-ready data, and cleaner SaaS-style UI/UX.

Priority order:

1. Data correctness
2. Role/access correctness
3. UX clarity
4. Feature completeness

---

## 1. Current Findings

The frontend is already organized with separate client/admin folders and route shells:

- `frontend/src/pages/client/*`
- `frontend/src/pages/admin/*`
- `frontend/src/components/client/*`
- `frontend/src/components/admin/*`
- `frontend/src/layouts/client/ClientLayout.vue`
- `frontend/src/layouts/admin/AdminLayout.vue`

However, the runtime data architecture is not production-ready:

- Client order history is stored locally in `localStorage` through `clientOrders.js`.
- Admin order status is generated artificially in `adminOperations.js`.
- Backend orders currently do not persist `status`, `paymentMethod`, `deliveryNote`, or `timeline`.
- Admin product, supplier, inventory, import, finance, and dashboard flows are mostly browser-local or derived data.
- Product CRUD API helpers exist in `frontend/src/api/client.js`, but backend routes do not currently expose matching mounted CRUD endpoints.
- UI copy is still hardcoded in English; Vietnamese localization is not implemented yet.

The most important correction is to make backend data authoritative before polishing UI.

---

## 2. Target Frontend Architecture

Recommended structure:

```txt
frontend/src
├── api/
│   ├── http.js
│   ├── books.api.js
│   ├── orders.api.js
│   ├── admin.api.js
│   ├── analytics.api.js
│   └── normalizers.js
├── stores/
│   ├── clientAuth.js
│   ├── adminAuth.js
│   ├── cart.js
│   ├── books.js
│   ├── orders.js
│   ├── adminOrders.js
│   ├── adminProducts.js
│   ├── adminInventory.js
│   ├── adminSuppliers.js
│   ├── adminAnalytics.js
│   ├── permissions.js
│   └── theme.js
├── composables/
│   ├── usePermissions.js
│   ├── useOrderSync.js
│   ├── useCsvExport.js
│   ├── usePagination.js
│   ├── useTableState.js
│   └── useNotifications.js
├── router/
├── layouts/
├── pages/
├── components/
├── i18n/
└── styles/
```

Rules:

- Backend is the source of truth for orders, products, stock, suppliers, users, audit logs, permissions, and analytics.
- `localStorage` is allowed only for theme, cart draft, and non-authoritative UI preferences.
- Stores should be domain-focused; avoid one large `adminOperations` store.
- API normalization should live in `api/normalizers.js`, not inside page components.
- Page components should orchestrate views, not own business rules.

---

## 3. Routing Structure

Keep `createWebHashHistory()` because the project already uses hash routing and backend SPA fallback is currently risky.

Target route metadata:

```js
meta: {
  area: "client" | "admin",
  requiresAuth: true,
  guestOnly: true,
  permissions: ["orders.view"],
  title: "..."
}
```

### Client Routes

```txt
/client
/client/books
/client/books/:id
/client/checkout
/client/orders
/client/orders/:id
/client/profile
/client/login
/client/register
```

Cart should become a floating bottom-right popup/drawer. `/client/cart` may remain temporarily as a fallback/deep-link route during migration.

### Admin Routes

```txt
/admin/login
/admin/dashboard
/admin/orders
/admin/orders/:id
/admin/products
/admin/inventory
/admin/customers
/admin/customers/:id
/admin/finance
/admin/suppliers
/admin/imports
/admin/audit-logs
/admin/audit-logs/:id
/admin/roles
/admin/reports
/admin/forbidden
```

Route guard requirements:

- Block unauthenticated admin routes.
- Block client/admin cross-access.
- Check `meta.permissions` for admin routes.
- Redirect forbidden admin access to `/admin/forbidden`.
- Hide inaccessible navigation items.
- Disable unauthorized action buttons when a user can view a page but cannot perform an action.

---

## 4. Component Structure

### Client Components

```txt
components/client/
├── ClientHeader.vue
├── ClientProfileMenu.vue
├── ClientFloatingCart.vue
├── ClientCartDrawer.vue
├── ClientBookCard.vue
├── ClientOrderTimeline.vue
├── ClientOrderStatusBadge.vue
├── ClientProfileForm.vue
├── ClientConfirmDialog.vue
└── ClientToast.vue
```

### Admin Components

```txt
components/admin/
├── AdminSidebar.vue
├── AdminTopbar.vue
├── AdminPermissionGate.vue
├── AdminDataTable.vue
├── AdminMetricCard.vue
├── AdminChartCard.vue
├── AdminOrderTimeline.vue
├── AdminStatusSelect.vue
├── AdminFilterBar.vue
├── AdminCsvExportButton.vue
├── AdminAuditLogTable.vue
├── AdminRoleMatrix.vue
└── AdminEmptyState.vue
```

`AdminDataTable.vue` should be upgraded because the current version uses broad `JSON.stringify()` search and string sorting for numeric/date values.

Table requirements:

- Search
- Filter
- Sort
- Pagination
- Loading state
- Empty state
- Error state
- Optional server-side mode
- Vietnamese labels
- Accessible table headers and keyboard focus

---

## 5. Order Sync Design

### Current Problem

- Client creates local order IDs like `QB-<timestamp>`.
- Backend creates Mongo `_id`.
- Admin uses backend `_id`.
- Client order history never fetches backend orders.
- Admin status updates never persist to backend.

### Target Backend Order Shape

```js
{
  userID,
  orderCode,
  orderBooks,
  totalMoney,
  status,
  paymentMethod,
  deliveryNote,
  shippingAddress,
  customerSnapshot,
  timeline: [
    {
      status,
      actorId,
      actorRole,
      note,
      createdAt
    }
  ],
  createdAt,
  updatedAt
}
```

### Order Status Lifecycle

```txt
Pending → Confirmed → Shipping → Completed
Pending → Cancelled
Confirmed → Cancelled
Shipping → Completed
```

Vietnamese display labels:

```txt
Pending   → Chờ xử lý
Confirmed → Đã xác nhận
Shipping  → Đang giao
Completed → Hoàn tất
Cancelled → Đã hủy
```

### Target Flow

```txt
Client checkout
→ POST /order
→ backend returns full persisted order
→ client stores returned order in orders store
→ client order history fetches GET /orders/me
→ admin fetches GET /admin/orders
→ admin status update PATCH /admin/orders/:id/status
→ backend persists status + timeline
→ client sees update via polling
```

### Near Real-Time Strategy

Start with polling:

- Client order detail/history: every 15–30 seconds
- Admin active order pages: every 5–10 seconds
- Dashboard counters: every 30 seconds

Future upgrade path:

- Add SSE for server-to-client operational updates.
- Use WebSocket only if multiple operators need live collaborative updates.

Polling is the recommended first step because it is simpler, reliable, and sufficient for this bookstore scale.

---

## 6. Dashboard Data Flow

Current dashboard issues:

- Status counts are synthetic.
- Revenue depends on fake completed statuses.
- Stock is local-only.
- Product cost/profit is estimated locally.

Target flow:

```txt
Transactional collections
→ scheduled aggregation job / materialized reporting collections
→ GET /admin/analytics/dashboard
→ adminAnalytics store
→ dashboard charts/cards
```

Dashboard response should be pre-mapped by backend:

```js
{
  revenue: {
    today,
    week,
    month,
    total
  },
  orders: {
    total,
    pending,
    confirmed,
    shipping,
    completed,
    cancelled
  },
  topProducts: [],
  lowStock: [],
  revenueSeries: [],
  productSalesSeries: [],
  orderStatusSeries: []
}
```

Charts:

- Line: revenue over time
- Bar: top products
- Pie/donut: order status mix
- Optional heatmap: order volume by day/hour

Recommended chart library for Phase 2: `vue-chartjs` + `chart.js`.

---

## 7. Simplified RBAC Design

Maximum roles: 3.

### Roles

1. **Owner**
   - Full access.
   - Can manage roles, audit logs, finance, products, inventory, suppliers, and orders.

2. **Manager**
   - Runs daily operations.
   - Can manage orders, products, inventory, suppliers, customers, dashboard, and reports.
   - Cannot manage roles or delete audit logs.

3. **Staff**
   - Handles front-line operations.
   - Can view/update orders and customers.
   - Can view products/inventory.
   - Cannot access finance, role management, or sensitive exports.

### Permission Groups

```txt
orders.view
orders.update
orders.cancel
orders.status.update

products.view
products.create
products.update
products.delete

inventory.view
inventory.adjust
inventory.import
inventory.export

customers.view
customers.update

finance.view
finance.export

reports.view
reports.export

audit_logs.view
audit_logs.export

roles.view
roles.manage

suppliers.view
suppliers.create
suppliers.update
suppliers.delete
```

### Default Permission Matrix

| Permission | Owner | Manager | Staff |
|---|---:|---:|---:|
| orders.view | Yes | Yes | Yes |
| orders.update | Yes | Yes | Yes |
| orders.cancel | Yes | Yes | No |
| orders.status.update | Yes | Yes | Yes |
| products.view | Yes | Yes | Yes |
| products.create | Yes | Yes | No |
| products.update | Yes | Yes | No |
| products.delete | Yes | No | No |
| inventory.view | Yes | Yes | Yes |
| inventory.adjust | Yes | Yes | No |
| inventory.import | Yes | Yes | No |
| inventory.export | Yes | Yes | No |
| customers.view | Yes | Yes | Yes |
| customers.update | Yes | Yes | Yes |
| finance.view | Yes | No/Optional | No |
| finance.export | Yes | No | No |
| reports.view | Yes | Yes | No |
| reports.export | Yes | Yes | No |
| audit_logs.view | Yes | Yes | No |
| audit_logs.export | Yes | No | No |
| roles.view | Yes | No | No |
| roles.manage | Yes | No | No |
| suppliers.view | Yes | Yes | Yes |
| suppliers.create | Yes | Yes | No |
| suppliers.update | Yes | Yes | No |
| suppliers.delete | Yes | No | No |

Frontend enforcement:

- Router checks `route.meta.permissions`.
- Sidebar hides inaccessible modules.
- Buttons use `AdminPermissionGate`.
- Forbidden states show clear Vietnamese messaging.
- Backend must also enforce permissions. Frontend RBAC is for UX, not security.

---

## 8. Audit Log Design

Audit logs should be backend-persisted and queryable.

Schema:

```js
{
  actor_id,
  actor_role,
  action,
  target_type,
  target_id,
  before,
  after,
  metadata: {
    ip,
    user_agent,
    request_id
  },
  createdAt
}
```

Track:

- Order creation/status changes/cancellation
- Product create/update/delete
- Stock adjustments/imports
- Supplier changes
- User/customer changes
- Role/permission changes
- Finance CSV exports
- Audit log exports
- Login failures if backend supports it

Admin UI:

```txt
/admin/audit-logs
/admin/audit-logs/:id
```

Filters:

- Actor
- Role
- Action
- Target type
- Target ID
- Date range

Every audit-log CSV export should itself create an audit event.

---

## 9. BI Schema Proposal

Use a pragmatic reporting model first, not a full data warehouse.

Facts:

```txt
fact_orders
fact_order_items
fact_revenue
fact_inventory_movements
```

Dimensions:

```txt
dim_products
dim_customers
dim_date
dim_staff
dim_order_status
```

Recommended grains:

- `fact_orders`: one row per order
- `fact_order_items`: one row per book line item
- `fact_revenue`: one row per revenue/payment/refund event
- `fact_inventory_movements`: one row per stock movement

Data flow:

```txt
Mongo transactional data
→ scheduled aggregation every 5–30 minutes
→ reporting collections
→ dashboard/report/export APIs
→ Vue admin analytics store
```

Use scheduled jobs/materialized collections first. Move to ETL/warehouse only when there are multiple external systems or serious ad hoc BI needs.

---

## 10. Client UI/UX Plan

Visual direction: clean Vietnamese bookstore storefront, warm but modern.

Changes:

- Header:
  - Logo left
  - Catalog/search center
  - Theme toggle and profile dropdown right
- Profile dropdown:
  - Hồ sơ
  - Lịch sử đơn hàng
  - Đăng xuất
- Cart:
  - Floating bottom-right popup/drawer
  - Quantity controls
  - Checkout CTA
- Profile edit:
  - Form validation
  - Confirmation dialog
  - Success notification
- Order history:
  - Server-backed list
  - Status badge
  - Detail page with timeline
- Order timeline:
  - Chờ xử lý
  - Đã xác nhận
  - Đang giao
  - Hoàn tất
  - Đã hủy

---

## 11. Admin UI/UX Plan

Visual direction: clean SaaS operations console.

Dashboard:

- Top KPI cards
- Exception queues first:
  - Orders needing action
  - Low stock
  - Recent imports
- Charts below
- Recent audit activity

Orders:

- Table first
- Filters: status, date, customer, amount
- Search by order code/customer
- Detail page or drawer:
  - Customer
  - Items
  - Payment
  - Timeline
  - Status actions

Products/Inventory:

- Product CRUD
- Add product description field
- Stock threshold
- Bulk activate/deactivate
- Bulk import/export
- Stock movement history

Suppliers/import:

- Supplier CRUD
- Import stock form
- Import history table

Finance:

- Revenue filters
- CSV export
- Profit estimate only when cost exists

Audit logs:

- Filterable table
- Detail view
- CSV export

All UI text should be Vietnamese, professional, and consistent.

---

## 12. Backend/Data Improvements Needed

Required backend changes for frontend correctness:

1. Add order fields:
   - `status`
   - `orderCode`
   - `paymentMethod`
   - `deliveryNote`
   - `shippingAddress`
   - `customerSnapshot`
   - `timeline`

2. Add APIs:
   - `GET /orders/me`
   - `GET /orders/:id`
   - `PATCH /admin/orders/:id/status`
   - Product CRUD routes if admin products are real
   - Supplier/import routes if admin suppliers are real
   - Analytics endpoints
   - Audit log endpoints
   - Role/permission endpoints

3. Fix auth/data integrity:
   - Do not trust `req.body.id` for order user.
   - Derive user ID from JWT.
   - Handle missing Authorization header safely.
   - Add backend permission checks.

4. Product schema should add:
   - `description`
   - `stock`
   - `lowStockThreshold`
   - `cost`
   - `active`
   - `sku`
   - optional supplier relationship

---

## 13. CSV Export Plan

Standardize CSV exports through one helper.

Rules:

- UTF-8 BOM for Excel compatibility.
- Vietnamese-friendly date format or ISO date plus local display.
- Currency as numeric VND column, not formatted string only.
- Escape commas, quotes, and newlines correctly.
- Export current filters.
- Log export in audit logs.

Finance columns:

```txt
Mã đơn hàng
Ngày tạo
Khách hàng
Email
Trạng thái
Tổng tiền
Phương thức thanh toán
Số sản phẩm
```

Order item export should use line-item grain:

```txt
Mã đơn hàng
Ngày tạo
SKU/ISBN
Tên sách
Số lượng
Đơn giá
Thành tiền
Trạng thái đơn hàng
```

---

## 14. Localization Plan

Add Vue I18n.

Structure:

```txt
src/i18n/
├── index.js
└── locales/
    └── vi.json
```

Default locale: Vietnamese.

No hardcoded user-facing English should remain in:

- Templates
- Store error messages
- Table labels
- Button labels
- Empty states
- Notifications
- Dialogs

Keep status codes internal in English if useful, but display Vietnamese labels through a mapping.

---

## 15. Migration Strategy

Recommended Phase 2 sequence:

1. Foundation
   - Split API client by domain.
   - Add Vietnamese i18n.
   - Add shared formatters for date/currency/status.
   - Add permission store and route meta structure.

2. Order correctness
   - Update backend order schema/API.
   - Refactor client order store to fetch backend orders.
   - Refactor admin order store to persist status updates.
   - Add shared order timeline UI.

3. Client UX
   - Profile dropdown.
   - Floating cart popup.
   - Profile confirmation/success UX.
   - Vietnamese copy.

4. Admin operations
   - Refactor `adminOperations.js` into focused stores.
   - Improve orders/products/tables.
   - Add real product description/stock fields.
   - Add suppliers/imports if backend endpoints are approved.

5. Analytics/finance
   - Add real analytics mapping.
   - Add CSV export helpers.
   - Add dashboard charts.

6. RBAC/audit
   - Add route permission checks.
   - Add permission-gated UI.
   - Add audit log pages.

7. Verification
   - Build frontend.
   - Manually verify client/admin flows.
   - Add test runner if approved.

---

## 16. Risks & Trade-Offs

| Risk | Recommendation |
|---|---|
| Backend currently lacks required data fields | Fix order/product schema before polishing UI |
| Admin features can become overbuilt | Keep only 3 roles and implement operational essentials first |
| WebSocket complexity | Start with polling, add SSE/WebSocket later only if needed |
| RBAC only in frontend is insecure | Frontend gates UX; backend must enforce |
| Dashboard can show misleading data | Use backend mapped analytics, not local estimates |
| Supplier/import features are currently local-only | Implement backend support or explicitly mark out of scope |
| CSV exports can become inaccurate | Export from server-backed data and log every export |
| Vietnamese localization may be inconsistent | Centralize all strings in i18n files |

---

## 17. Recommended Phase 2 Starting Scope

Start with data correctness first:

1. Refactor frontend API/store architecture.
2. Make orders backend-authoritative.
3. Add client/admin order sync and timeline.
4. Add Vietnamese localization foundation.
5. Improve client/admin UI and operational features after data is reliable.

Phase 2 should not begin until this plan is explicitly approved.
