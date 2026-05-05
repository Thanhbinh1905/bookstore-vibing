<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useClientAuthStore } from "../../stores/clientAuth";

const auth = useClientAuthStore();
const router = useRouter();
const name = ref("QB Reader");
const email = ref("reader@qb-bookstore.local");
const password = ref("User123!");

async function submit() {
  await auth.signUp(name.value, email.value, password.value);
  router.push("/client/login");
}
</script>

<template>
  <section class="auth-screen">
    <form class="auth-panel" @submit.prevent="submit">
      <p class="eyebrow">Tạo tài khoản</p>
      <h1>Bắt đầu tủ sách của bạn.</h1>
      <label>Họ tên<input v-model="name" class="input" /></label>
      <label>Email<input v-model="email" class="input" type="email" /></label>
      <label>Mật khẩu<input v-model="password" class="input" type="password" /></label>
      <p v-if="auth.error" class="danger-text">{{ auth.error }}</p>
      <button class="button primary-button" type="submit">Đăng ký</button>
    </form>
  </section>
</template>
