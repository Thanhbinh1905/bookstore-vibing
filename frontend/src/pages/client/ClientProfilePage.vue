<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { RouterLink } from "vue-router";
import { useClientAuthStore } from "../../stores/clientAuth";
import { useClientOrdersStore } from "../../stores/clientOrders";
import { statusLabel } from "../../utils/formatters";

const auth = useClientAuthStore();
const orders = useClientOrdersStore();
const form = reactive({ ...auth.profile });
const passwordForm = reactive({ currentPassword: "", newPassword: "", confirmPassword: "" });
const confirmOpen = ref(false);
const message = ref("");
const error = ref("");

onMounted(async () => {
  try {
    const profile = await auth.loadProfile();
    Object.assign(form, profile);
    await orders.fetchOrders();
  } catch (err) {
    error.value = err.message;
  }
});

const recentOrders = computed(() => orders.sortedOrders.slice(0, 3));

async function save() {
  error.value = "";
  message.value = "";
  try {
    const profile = await auth.updateProfile({ ...form });
    Object.assign(form, profile);
    confirmOpen.value = false;
    message.value = "Đã cập nhật hồ sơ giao hàng.";
  } catch (err) {
    error.value = err.message;
  }
}

async function changePassword() {
  error.value = "";
  message.value = "";
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    error.value = "Mật khẩu mới chưa khớp.";
    return;
  }
  try {
    await auth.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
    Object.assign(passwordForm, { currentPassword: "", newPassword: "", confirmPassword: "" });
    message.value = "Đã đổi mật khẩu tài khoản.";
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <section class="client-page account-center-page">
    <div class="section-heading">
      <p class="eyebrow">Tài khoản</p>
      <h1>Trung tâm tài khoản</h1>
      <p>Quản lý thông tin cá nhân, địa chỉ giao hàng, bảo mật và các đơn gần đây.</p>
      <p v-if="message" class="success-text" role="status">{{ message }}</p>
      <p v-if="error" class="error-text" role="alert">{{ error }}</p>
    </div>

    <div class="account-center-grid">
      <aside class="panel account-overview-card">
        <p class="eyebrow">Tổng quan</p>
        <h2>{{ auth.profile.name || 'Khách hàng QB' }}</h2>
        <p>{{ auth.profile.email }}</p>
        <div class="mini-line"><span>Đơn gần đây</span><strong>{{ orders.orders.length }}</strong></div>
        <RouterLink class="button ghost-button full-button" to="/client/orders">Xem lịch sử đơn hàng</RouterLink>
      </aside>

      <div class="account-center-stack">
        <form class="panel form-stack" @submit.prevent="confirmOpen = true">
          <p class="eyebrow">Thông tin cá nhân & liên hệ</p>
          <h2>Hồ sơ giao hàng</h2>
          <label>Họ tên<input v-model="form.name" class="input" required /></label>
          <label>Email<input v-model="form.email" class="input" type="email" required /></label>
          <label>Số điện thoại<input v-model="form.phone" class="input" /></label>
          <label>Địa chỉ giao hàng<textarea v-model="form.address" class="input" rows="4"></textarea></label>
          <button class="button primary-button" type="submit" :disabled="auth.status === 'loading'">Lưu hồ sơ</button>
        </form>

        <form class="panel form-stack" @submit.prevent="changePassword">
          <p class="eyebrow">Bảo mật</p>
          <h2>Đổi mật khẩu</h2>
          <p class="muted-text">Mật khẩu mới cần tối thiểu 8 ký tự.</p>
          <label>Mật khẩu hiện tại<input v-model="passwordForm.currentPassword" class="input" type="password" required /></label>
          <label>Mật khẩu mới<input v-model="passwordForm.newPassword" class="input" type="password" minlength="8" required /></label>
          <label>Nhập lại mật khẩu mới<input v-model="passwordForm.confirmPassword" class="input" type="password" minlength="8" required /></label>
          <button class="button primary-button" type="submit" :disabled="auth.status === 'loading'">Đổi mật khẩu</button>
        </form>

        <section class="panel form-stack">
          <p class="eyebrow">Đơn gần đây</p>
          <h2>Theo dõi mua hàng</h2>
          <RouterLink v-for="order in recentOrders" :key="order.id" class="mini-line" :to="`/client/orders/${order.id}`">
            <span>{{ order.orderCode }}</span>
            <strong>{{ statusLabel(order.status) }}</strong>
          </RouterLink>
          <p v-if="!recentOrders.length" class="muted-text">Bạn chưa có đơn hàng nào.</p>
        </section>
      </div>
    </div>

    <div v-if="confirmOpen" class="dialog-backdrop" role="presentation">
      <section class="dialog-card" role="dialog" aria-modal="true" aria-labelledby="profile-confirm-title">
        <h2 id="profile-confirm-title">Xác nhận cập nhật</h2>
        <p>Thông tin này sẽ được dùng cho các đơn hàng tiếp theo.</p>
        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="confirmOpen = false">Hủy</button>
          <button class="button primary-button" type="button" @click="save">Xác nhận</button>
        </div>
      </section>
    </div>
  </section>
</template>
