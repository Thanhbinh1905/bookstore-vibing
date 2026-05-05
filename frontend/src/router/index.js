import { createRouter, createWebHashHistory } from "vue-router";
import { useAdminAuthStore } from "../stores/adminAuth";
import { useClientAuthStore } from "../stores/clientAuth";

const ClientLayout = () => import("../layouts/client/ClientLayout.vue");
const AdminLayout = () => import("../layouts/admin/AdminLayout.vue");
const ClientCatalogPage = () => import("../pages/client/ClientCatalogPage.vue");
const ClientBookDetailPage = () => import("../pages/client/ClientBookDetailPage.vue");
const ClientCartPage = () => import("../pages/client/ClientCartPage.vue");
const ClientCheckoutPage = () => import("../pages/client/ClientCheckoutPage.vue");
const ClientLoginPage = () => import("../pages/client/ClientLoginPage.vue");
const ClientRegisterPage = () => import("../pages/client/ClientRegisterPage.vue");
const ClientProfilePage = () => import("../pages/client/ClientProfilePage.vue");
const ClientOrdersPage = () => import("../pages/client/ClientOrdersPage.vue");
const ClientOrderDetailPage = () => import("../pages/client/ClientOrderDetailPage.vue");
const AdminLoginPage = () => import("../pages/admin/AdminLoginPage.vue");
const AdminDashboardPage = () => import("../pages/admin/AdminDashboardPage.vue");
const AdminOrdersPage = () => import("../pages/admin/AdminOrdersPage.vue");
const AdminOrderDetailPage = () => import("../pages/admin/AdminOrderDetailPage.vue");
const AdminProductsPage = () => import("../pages/admin/AdminProductsPage.vue");
const AdminCategoriesPage = () => import("../pages/admin/AdminCategoriesPage.vue");
const AdminStaffPage = () => import("../pages/admin/AdminStaffPage.vue");
const AdminCustomersPage = () => import("../pages/admin/AdminCustomersPage.vue");
const AdminFinancePage = () => import("../pages/admin/AdminFinancePage.vue");
const AdminSuppliersPage = () => import("../pages/admin/AdminSuppliersPage.vue");
const AdminNotificationsPage = () => import("../pages/admin/AdminNotificationsPage.vue");
const AdminAuditLogsPage = () => import("../pages/admin/AdminAuditLogsPage.vue");
const AdminForbiddenPage = () => import("../pages/admin/AdminForbiddenPage.vue");
const NotFoundPage = () => import("../pages/NotFoundPage.vue");

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior() {
    return { top: 0 };
  },
  routes: [
    { path: "/", redirect: "/client" },
    {
      path: "/client",
      component: ClientLayout,
      meta: { area: "client" },
      children: [
        { path: "", redirect: "/client/books" },
        { path: "books", name: "client-books", component: ClientCatalogPage },
        { path: "categories/:slug", name: "client-category", component: ClientCatalogPage },
        { path: "books/:id", name: "client-book-detail", component: ClientBookDetailPage },
        { path: "cart", name: "client-cart", component: ClientCartPage },
        { path: "checkout", name: "client-checkout", component: ClientCheckoutPage, meta: { requiresClient: true } },
        { path: "login", name: "client-login", component: ClientLoginPage, meta: { guestClient: true } },
        { path: "register", name: "client-register", component: ClientRegisterPage, meta: { guestClient: true } },
        { path: "profile", name: "client-profile", component: ClientProfilePage, meta: { requiresClient: true } },
        { path: "orders", name: "client-orders", component: ClientOrdersPage, meta: { requiresClient: true } },
        { path: "orders/:id", name: "client-order-detail", component: ClientOrderDetailPage, meta: { requiresClient: true } },
      ],
    },
    {
      path: "/admin/login",
      name: "admin-login",
      component: AdminLoginPage,
      meta: { guestAdmin: true, area: "admin" },
    },
    {
      path: "/admin",
      component: AdminLayout,
      meta: { area: "admin", requiresAdmin: true },
      children: [
        { path: "", redirect: "/admin/dashboard" },
        { path: "dashboard", name: "admin-dashboard", component: AdminDashboardPage, meta: { permissions: ["reports.view"] } },
        { path: "orders", name: "admin-orders", component: AdminOrdersPage, meta: { permissions: ["orders.view"] } },
        { path: "orders/:id", name: "admin-order-detail", component: AdminOrderDetailPage, meta: { permissions: ["orders.view"] } },
        { path: "products", name: "admin-products", component: AdminProductsPage, meta: { permissions: ["products.view"] } },
        { path: "categories", name: "admin-categories", component: AdminCategoriesPage, meta: { permissions: ["products.update"] } },
        { path: "staff", name: "admin-staff", component: AdminStaffPage, meta: { permissions: ["staff.manage"] } },
        { path: "customers", name: "admin-customers", component: AdminCustomersPage, meta: { permissions: ["customers.view"] } },
        { path: "finance", name: "admin-finance", component: AdminFinancePage, meta: { permissions: ["finance.view"] } },
        { path: "suppliers", name: "admin-suppliers", component: AdminSuppliersPage, meta: { permissions: ["suppliers.view"] } },
        { path: "notifications", name: "admin-notifications", component: AdminNotificationsPage, meta: { permissions: ["orders.view"] } },
        { path: "audit-logs", name: "admin-audit-logs", component: AdminAuditLogsPage, meta: { permissions: ["audit_logs.view"] } },
        { path: "forbidden", name: "admin-forbidden", component: AdminForbiddenPage },
      ],
    },
    { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundPage },
  ],
});

router.beforeEach((to) => {
  const clientAuth = useClientAuthStore();
  const adminAuth = useAdminAuthStore();

  if (to.meta.requiresAdmin && !adminAuth.isAuthenticated) {
    return { name: "admin-login", query: { redirect: to.fullPath } };
  }

  if (to.meta.requiresClient && !clientAuth.isAuthenticated) {
    return { name: "client-login", query: { redirect: to.fullPath } };
  }

  if (to.meta.area === "client" && adminAuth.isAuthenticated) {
    return { name: "admin-dashboard" };
  }

  if (to.meta.guestAdmin && adminAuth.isAuthenticated) {
    return { name: "admin-dashboard" };
  }

  if (to.meta.guestClient && clientAuth.isAuthenticated) {
    return { name: "client-profile" };
  }

  const requiredPermissions = to.matched.flatMap((record) => record.meta.permissions || []);
  if (requiredPermissions.length && !requiredPermissions.every((permission) => adminAuth.hasPermission(permission))) {
    return { name: "admin-forbidden" };
  }

  return true;
});

export default router;
