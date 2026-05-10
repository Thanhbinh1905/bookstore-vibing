<script setup>
import { RouterLink, RouterView, useRoute, useRouter } from "vue-router";
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import ClientFloatingCart from "../../components/client/ClientFloatingCart.vue";
import ClientThemeToggle from "../../components/client/ClientThemeToggle.vue";
import AppDialog from "../../components/ui/AppDialog.vue";
import { useClientAuthStore } from "../../stores/clientAuth";

const auth = useClientAuthStore();
const route = useRoute();
const router = useRouter();
const isProfileOpen = ref(false);
const isEditProfileOpen = ref(false);
const isPasswordDialogOpen = ref(false);
const profileMenuRoot = ref(null);
const profileTrigger = ref(null);
const profileForm = reactive({ name: "", email: "", phone: "", address: "" });
const passwordForm = reactive({ currentPassword: "", newPassword: "", confirmPassword: "" });
const message = ref("");
const error = ref("");

function syncProfileForm(profile = auth.profile) {
  Object.assign(profileForm, {
    name: profile.name || "",
    email: profile.email || "",
    phone: profile.phone || "",
    address: profile.address || "",
  });
}

function resetPasswordForm() {
  Object.assign(passwordForm, { currentPassword: "", newPassword: "", confirmPassword: "" });
}

function clearFeedback() {
  message.value = "";
  error.value = "";
}

async function loadProfileData() {
  try {
    const profile = await auth.loadProfile();
    syncProfileForm(profile);
  } catch (err) {
    error.value = err.message;
  }
}

function getMenuActions() {
  return [
    ...(profileMenuRoot.value?.querySelectorAll(
      ".profile-popup-actions a, .profile-popup-actions button:not(:disabled)"
    ) || []),
  ];
}

function focusFirstProfileAction() {
  getMenuActions()[0]?.focus();
}

async function openProfileMenu() {
  clearFeedback();
  await loadProfileData();
  isProfileOpen.value = true;
  nextTick(focusFirstProfileAction);
}

function clearProfileQuery() {
  if (route.query.account !== "profile") return;
  const nextQuery = { ...route.query };
  delete nextQuery.account;
  router.replace({ query: nextQuery });
}

function closeProfileMenu(restoreFocus = false) {
  isProfileOpen.value = false;
  clearProfileQuery();
  if (restoreFocus) {
    nextTick(() => profileTrigger.value?.focus());
  }
}

async function toggleProfileMenu() {
  if (isProfileOpen.value) {
    closeProfileMenu();
    return;
  }

  await openProfileMenu();
}

function openEditProfileDialog() {
  syncProfileForm();
  clearFeedback();
  closeProfileMenu();
  isEditProfileOpen.value = true;
}

function closeEditProfileDialog() {
  isEditProfileOpen.value = false;
  syncProfileForm();
}

function openPasswordDialog() {
  resetPasswordForm();
  clearFeedback();
  closeProfileMenu();
  isPasswordDialogOpen.value = true;
}

function closePasswordDialog() {
  isPasswordDialogOpen.value = false;
  resetPasswordForm();
}

async function saveProfile() {
  clearFeedback();
  try {
    const profile = await auth.updateProfile({ ...profileForm });
    syncProfileForm(profile);
    message.value = "Đã cập nhật hồ sơ giao hàng.";
    closeEditProfileDialog();
    isProfileOpen.value = true;
    nextTick(focusFirstProfileAction);
  } catch (err) {
    error.value = err.message;
  }
}

async function changePassword() {
  clearFeedback();
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    error.value = "Mật khẩu mới chưa khớp.";
    return;
  }

  try {
    await auth.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
    message.value = "Đã đổi mật khẩu tài khoản.";
    closePasswordDialog();
    isProfileOpen.value = true;
    nextTick(focusFirstProfileAction);
  } catch (err) {
    error.value = err.message;
  }
}

function handleProfilePointerDown(event) {
  if (isProfileOpen.value && profileMenuRoot.value && !profileMenuRoot.value.contains(event.target)) {
    closeProfileMenu();
  }
}

function handleProfileKeydown(event) {
  if (event.key === "Escape" && isProfileOpen.value) {
    event.preventDefault();
    closeProfileMenu(true);
    return;
  }

  if (event.key !== "Tab" || !isProfileOpen.value) return;

  const actions = getMenuActions();
  if (!actions.length) return;

  const currentIndex = actions.indexOf(document.activeElement);
  const nextIndex = event.shiftKey
    ? (currentIndex <= 0 ? actions.length - 1 : currentIndex - 1)
    : (currentIndex === actions.length - 1 ? 0 : currentIndex + 1);

  event.preventDefault();
  actions[nextIndex]?.focus();
}

function handleProfileFocusOut(event) {
  const nextFocused = event.relatedTarget;
  if (isProfileOpen.value && profileMenuRoot.value && nextFocused && !profileMenuRoot.value.contains(nextFocused)) {
    closeProfileMenu();
  }
}

function signOut() {
  closeProfileMenu();
  closeEditProfileDialog();
  closePasswordDialog();
  auth.signOut();
  router.push("/client/books");
}

watch(
  () => auth.profile,
  (profile) => {
    syncProfileForm(profile);
  },
  { deep: true, immediate: true }
);

watch(
  () => route.query.account,
  async (value) => {
    if (value === "profile" && auth.isAuthenticated) {
      await openProfileMenu();
    }
  },
  { immediate: true }
);

onMounted(() => {
  document.addEventListener("pointerdown", handleProfilePointerDown);
  document.addEventListener("keydown", handleProfileKeydown);
  if (auth.isAuthenticated) {
    loadProfileData();
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handleProfilePointerDown);
  document.removeEventListener("keydown", handleProfileKeydown);
});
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

      <div class="client-actions">
        <ClientThemeToggle />

        <div v-if="auth.isAuthenticated" ref="profileMenuRoot" class="profile-menu" @focusout="handleProfileFocusOut">
          <button ref="profileTrigger" class="button ghost-button" type="button" aria-haspopup="dialog" :aria-expanded="isProfileOpen" @click="toggleProfileMenu">
            {{ auth.profile.name || 'Tài khoản' }}
          </button>

          <div v-if="isProfileOpen" class="profile-menu-panel profile-popup-card" role="dialog" aria-label="Thao tác tài khoản khách hàng">
            <div class="profile-popup-summary">
              <p class="eyebrow">Tài khoản</p>
              <strong>{{ auth.profile.name || 'Khách hàng QB' }}</strong>
              <small>{{ auth.profile.email }}</small>
              <p v-if="auth.profile.phone">{{ auth.profile.phone }}</p>
              <p v-if="auth.profile.address" class="profile-popup-address">{{ auth.profile.address }}</p>
            </div>

            <p v-if="message" class="success-text" role="status">{{ message }}</p>
            <p v-if="error" class="error-text" role="alert">{{ error }}</p>

            <div class="profile-popup-actions">
              <button type="button" @click="openEditProfileDialog">Sửa hồ sơ</button>
              <button type="button" @click="openPasswordDialog">Đổi mật khẩu</button>
              <RouterLink to="/client/orders" @click="closeProfileMenu()">Lịch sử đơn hàng</RouterLink>
              <button type="button" @click="signOut">Đăng xuất</button>
            </div>
          </div>
        </div>

        <RouterLink v-else class="button primary-button" to="/client/login">Đăng nhập</RouterLink>
      </div>
    </header>

    <main>
      <RouterView />
    </main>

    <ClientFloatingCart />

    <AppDialog
      v-if="isEditProfileOpen"
      title="Cập nhật hồ sơ"
      description="Thông tin này sẽ được dùng cho các đơn hàng tiếp theo của bạn."
      max-width="34rem"
      :close-on-backdrop="false"
      :close-on-escape="false"
      @close="closeEditProfileDialog"
    >
      <form class="form-stack" @submit.prevent="saveProfile">
        <label>Họ tên<input v-model="profileForm.name" class="input" required data-autofocus /></label>
        <label>Email<input v-model="profileForm.email" class="input" type="email" required /></label>
        <label>Số điện thoại<input v-model="profileForm.phone" class="input" /></label>
        <label>Địa chỉ giao hàng<textarea v-model="profileForm.address" class="input" rows="4"></textarea></label>

        <p v-if="error" class="danger-text" role="alert">{{ error }}</p>
        <p v-if="message" class="success-text" role="status">{{ message }}</p>

        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="closeEditProfileDialog">Hủy</button>
          <button class="button primary-button" type="submit" :disabled="auth.status === 'loading'">Lưu hồ sơ</button>
        </div>
      </form>
    </AppDialog>

    <AppDialog
      v-if="isPasswordDialogOpen"
      title="Đổi mật khẩu"
      description="Mật khẩu mới cần tối thiểu 8 ký tự để tiếp tục bảo vệ tài khoản của bạn."
      max-width="34rem"
      :close-on-backdrop="false"
      :close-on-escape="false"
      @close="closePasswordDialog"
    >
      <form class="form-stack" @submit.prevent="changePassword">
        <label>Mật khẩu hiện tại<input v-model="passwordForm.currentPassword" class="input" type="password" required data-autofocus /></label>
        <label>Mật khẩu mới<input v-model="passwordForm.newPassword" class="input" type="password" minlength="8" required /></label>
        <label>Nhập lại mật khẩu mới<input v-model="passwordForm.confirmPassword" class="input" type="password" minlength="8" required /></label>

        <p v-if="error" class="danger-text" role="alert">{{ error }}</p>
        <p v-if="message" class="success-text" role="status">{{ message }}</p>

        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="closePasswordDialog">Hủy</button>
          <button class="button primary-button" type="submit" :disabled="auth.status === 'loading'">Đổi mật khẩu</button>
        </div>
      </form>
    </AppDialog>
  </div>
</template>
