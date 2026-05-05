<script setup>
import { RouterLink, RouterView, useRouter } from "vue-router";
import { useAdminAuthStore } from "../../stores/adminAuth";
import { useAdminOperationsStore } from "../../stores/adminOperations";

const auth = useAdminAuthStore();
const operations = useAdminOperationsStore();
const router = useRouter();

const navGroups = [
  {
    title: "Điều hành",
    links: [
      { label: "Tổng quan", to: "/admin/dashboard", permission: "reports.view" },
      { label: "Đơn hàng", to: "/admin/orders", permission: "orders.view" },
      { label: "Việc cần xử lý", to: "/admin/notifications", permission: "orders.view" },
    ],
  },
  {
    title: "Catalog",
    links: [
      { label: "Sản phẩm", to: "/admin/products", permission: "products.view" },
      { label: "Danh mục", to: "/admin/categories", permission: "products.update" },
      { label: "Nhà cung cấp", to: "/admin/suppliers", permission: "suppliers.view" },
    ],
  },
  {
    title: "Kinh doanh",
    links: [
      { label: "Khách hàng", to: "/admin/customers", permission: "customers.view" },
      { label: "Tài chính", to: "/admin/finance", permission: "finance.view" },
    ],
  },
  {
    title: "Hệ thống",
    links: [
      { label: "Nhân sự", to: "/admin/staff", permission: "staff.manage" },
      { label: "Nhật ký hệ thống", to: "/admin/audit-logs", permission: "audit_logs.view" },
    ],
  },
];

const visibleNavGroups = navGroups
  .map((group) => ({ ...group, links: group.links.filter((link) => auth.hasPermission(link.permission)) }))
  .filter((group) => group.links.length);

function signOut() {
  auth.signOut();
  router.push("/admin/login");
}
</script>

<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <RouterLink class="admin-brand" to="/admin/dashboard">
        <span class="admin-brand-mark">QB</span>
        <span>
          <strong>Quản trị bán hàng</strong>
          <small>Trung tâm vận hành</small>
        </span>
      </RouterLink>

      <nav class="admin-nav" aria-label="Điều hướng quản trị">
        <section v-for="group in visibleNavGroups" :key="group.title" class="admin-nav-section">
          <p>{{ group.title }}</p>
          <RouterLink v-for="link in group.links" :key="link.to" :to="link.to">
            {{ link.label }}
            <span v-if="link.to === '/admin/notifications' && operations.notifications.length" class="pill danger-pill">{{ operations.notifications.length }}</span>
          </RouterLink>
        </section>
      </nav>

      <p class="role-chip">{{ auth.role }}</p>
      <button class="button ghost-button admin-signout" type="button" @click="signOut">Đăng xuất</button>
    </aside>

    <section class="admin-main">
      <RouterView />
    </section>
  </div>
</template>
