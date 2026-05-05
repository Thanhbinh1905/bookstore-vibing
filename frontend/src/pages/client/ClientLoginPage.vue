<script setup>
import { computed, onMounted, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { api } from "../../api/client";
import { useClientAuthStore } from "../../stores/clientAuth";

const auth = useClientAuthStore();
const router = useRouter();
const route = useRoute();
const email = ref("");
const password = ref("");
const demoAccounts = ref([]);

const clientDemoAccounts = computed(() => demoAccounts.value.filter((account) => account.audience === "client"));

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
  router.push(route.query.redirect || "/client/profile");
}
</script>

<template>
  <section class="auth-screen">
    <form class="auth-panel" @submit.prevent="submit">
      <p class="eyebrow">Tài khoản khách hàng</p>
      <h1>Chào mừng bạn quay lại.</h1>
      <section v-if="clientDemoAccounts.length" class="demo-login-card" aria-label="Tài khoản demo khách hàng">
        <div>
          <p class="demo-login-label">Demo / POC only</p>
          <h2>Truy cập nhanh cho người dùng thử</h2>
        </div>
        <button
          v-for="account in clientDemoAccounts"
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
      <button class="button primary-button" type="submit">Đăng nhập</button>
      <RouterLink to="/client/register">Tạo tài khoản mới</RouterLink>
    </form>
  </section>
</template>
