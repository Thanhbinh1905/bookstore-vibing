<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "../../api/client";
import { useAdminAuthStore } from "../../stores/adminAuth";

const auth = useAdminAuthStore();
const router = useRouter();
const route = useRoute();
const email = ref("");
const password = ref("");
const demoAccounts = ref([]);

const adminDemoAccounts = computed(() => demoAccounts.value.filter((account) => account.audience === "admin"));

onMounted(async () => {
  try {
    const result = await api.getDemoAccounts();
    demoAccounts.value = result.accounts || [];
  } catch (_error) {
    demoAccounts.value = [];
  }
});

function useDemoAccount(account) {
  email.value = account.email;
  password.value = account.password;
}

async function submit() {
  await auth.signIn(email.value, password.value);
  router.push(route.query.redirect || "/admin/dashboard");
}
</script>

<template>
  <section class="admin-login-screen">
    <form class="auth-panel admin-auth-panel" @submit.prevent="submit">
      <p class="eyebrow">Truy cập quản trị</p>
      <h1>Vận hành nhà sách.</h1>
      <section v-if="adminDemoAccounts.length" class="demo-login-card" aria-label="Tài khoản demo quản trị">
        <div>
          <p class="demo-login-label">Demo / POC only</p>
          <h2>Chọn vai trò vận hành POC</h2>
        </div>
        <button
          v-for="account in adminDemoAccounts"
          :key="account.id"
          class="demo-account-button"
          type="button"
          @click="useDemoAccount(account)"
        >
          <span>
            <strong>{{ account.label }}</strong>
            <small>{{ account.email }}</small>
          </span>
          <span class="demo-role-pill">{{ account.role }}</span>
        </button>
      </section>
      <label>Email<input v-model="email" class="input" type="email" required /></label>
      <label>Mật khẩu<input v-model="password" class="input" type="password" required /></label>
      <p v-if="auth.error" class="danger-text">{{ auth.error }}</p>
      <button class="button primary-button" type="submit">Mở trang quản trị</button>
    </form>
  </section>
</template>
