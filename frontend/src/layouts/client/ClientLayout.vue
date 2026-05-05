<script setup>
import { RouterLink, RouterView, useRouter } from "vue-router";
import { ref } from "vue";
import ClientFloatingCart from "../../components/client/ClientFloatingCart.vue";
import ClientThemeToggle from "../../components/client/ClientThemeToggle.vue";
import { useCartStore } from "../../stores/cart";
import { useClientAuthStore } from "../../stores/clientAuth";

const cart = useCartStore();
const auth = useClientAuthStore();
const router = useRouter();
const isProfileOpen = ref(false);

function signOut() {
  auth.signOut();
  isProfileOpen.value = false;
  router.push("/client/books");
}
</script>

<template>
  <div class="client-shell">
    <header class="client-header">
      <RouterLink class="client-brand" to="/client/books" aria-label="QB BookStore client catalog">
        <span class="client-brand-mark">QB</span>
        <span>
          <strong>QB BookStore</strong>
          <small>Sách hay cho công việc và cuộc sống</small>
        </span>
      </RouterLink>

      <nav class="client-nav" aria-label="Điều hướng khách hàng">
        <RouterLink to="/client/books">Sách</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/client/orders">Đơn hàng</RouterLink>
      </nav>

      <div class="client-actions">
        <ClientThemeToggle />
        <div v-if="auth.isAuthenticated" class="profile-menu">
          <button class="button ghost-button" type="button" :aria-expanded="isProfileOpen" @click="isProfileOpen = !isProfileOpen">
            {{ auth.profile.name || 'Tài khoản' }}
          </button>
          <div v-if="isProfileOpen" class="profile-menu-panel" role="menu">
            <RouterLink role="menuitem" to="/client/profile" @click="isProfileOpen = false">Hồ sơ</RouterLink>
            <RouterLink role="menuitem" to="/client/orders" @click="isProfileOpen = false">Lịch sử đơn hàng</RouterLink>
            <button role="menuitem" type="button" @click="signOut">Đăng xuất</button>
          </div>
        </div>
        <RouterLink v-else class="button primary-button" to="/client/login">Đăng nhập</RouterLink>
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <ClientFloatingCart />
  </div>
</template>
