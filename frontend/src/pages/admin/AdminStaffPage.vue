<script setup>
import { onMounted, reactive, ref } from "vue";
import AdminActionMenu from "../../components/admin/AdminActionMenu.vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import AppDialog from "../../components/ui/AppDialog.vue";
import { useAdminAuthStore } from "../../stores/adminAuth";
import { useAdminOperationsStore } from "../../stores/adminOperations";

const auth = useAdminAuthStore();
const operations = useAdminOperationsStore();
const isEditorOpen = ref(false);
const isPasswordDialogOpen = ref(false);
const initialFormSnapshot = ref(null);
const roles = ["Owner", "Manager", "Staff"];
const columns = [
  { key: "name", label: "Nhân sự" },
  { key: "email", label: "Email" },
  { key: "role", label: "Vai trò" },
];
const form = reactive({ id: "", name: "", email: "", role: "Staff", password: "" });
const passwordForm = reactive({ id: "", password: "" });
const message = ref("");
const error = ref("");

onMounted(() => operations.loadStaff());

function resetForm() {
  Object.assign(form, initialFormSnapshot.value || { id: "", name: "", email: "", role: "Staff", password: "" });
}

function resetPasswordForm() {
  Object.assign(passwordForm, { id: "", password: "" });
}

function openCreateDialog() {
  initialFormSnapshot.value = null;
  Object.assign(form, { id: "", name: "", email: "", role: "Staff", password: "" });
  message.value = "";
  error.value = "";
  isEditorOpen.value = true;
}

function closeEditorDialog() {
  isEditorOpen.value = false;
  initialFormSnapshot.value = null;
  Object.assign(form, { id: "", name: "", email: "", role: "Staff", password: "" });
}

function closePasswordDialog() {
  isPasswordDialogOpen.value = false;
  resetPasswordForm();
}

function scheduleDialogOpen(target) {
  window.setTimeout(() => {
    target.value = true;
  }, 0);
}

function edit(staff) {
  Object.assign(form, { id: staff.id, name: staff.name, email: staff.email, role: staff.role, password: "" });
  initialFormSnapshot.value = { id: staff.id, name: staff.name, email: staff.email, role: staff.role, password: "" };
  message.value = "";
  error.value = "";
  scheduleDialogOpen(isEditorOpen);
}

function startPasswordReset(staff) {
  Object.assign(passwordForm, { id: staff.id, password: "" });
  message.value = "";
  error.value = "";
  scheduleDialogOpen(isPasswordDialogOpen);
}

async function save() {
  error.value = "";
  message.value = "";
  try {
    await operations.saveStaff({ ...form });
    message.value = form.id ? "Đã cập nhật tài khoản nhân sự." : "Đã tạo tài khoản nhân sự.";
    closeEditorDialog();
  } catch (err) {
    error.value = err.message;
  }
}

async function resetPassword() {
  error.value = "";
  message.value = "";
  try {
    await operations.resetStaffPassword(passwordForm.id, passwordForm.password);
    message.value = "Đã đặt lại mật khẩu nhân sự.";
    closePasswordDialog();
  } catch (err) {
    error.value = err.message;
  }
}

async function remove(staff) {
  error.value = "";
  message.value = "";
  try {
    await operations.deleteStaff(staff.id);
    message.value = "Đã xóa tài khoản nhân sự.";
    if (form.id === staff.id) resetForm();
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Phân quyền</p>
      <h1>Quản lý nhân sự vận hành</h1>
      <p>Chỉ Owner được tạo, cập nhật vai trò và đặt lại mật khẩu cho đội ngũ quản trị.</p>
    </div>

    <p v-if="message" class="success-text" role="status">{{ message }}</p>
    <p v-if="error" class="error-text" role="alert">{{ error }}</p>

    <div class="form-stack">
      <div class="panel">
        <div class="panel-toolbar">
          <p class="muted-text">Tạo tài khoản mới, cập nhật vai trò hoặc đặt lại mật khẩu mà không để form cố định chiếm nửa màn hình.</p>
          <button class="button primary-button" type="button" @click="openCreateDialog">Thêm nhân sự</button>
        </div>

        <AdminDataTable :columns="columns" :rows="operations.staff">
          <template #role="{ row }"><span class="role-chip">{{ row.role }}</span></template>
          <template #actions="{ row }">
            <AdminActionMenu label="Mở thao tác nhân sự">
              <template #default="{ close }">
                <button type="button" @click="edit(row); close(true)">Sửa</button>
                <button type="button" @click="startPasswordReset(row); close(true)">Mật khẩu</button>
                <button class="danger-text" type="button" :disabled="row.id === auth.adminId" @click="remove(row); close(true)">Xóa</button>
              </template>
            </AdminActionMenu>
          </template>
        </AdminDataTable>
      </div>
    </div>

    <AppDialog
      v-if="isEditorOpen"
      :title="form.id ? 'Cập nhật nhân sự' : 'Thêm nhân sự'"
      description="Dùng chung một modal rõ ràng cho cả tạo mới và chỉnh sửa tài khoản quản trị."
      max-width="34rem"
      :close-on-backdrop="false"
      :close-on-escape="false"
      @close="closeEditorDialog"
    >
      <form class="form-stack" @submit.prevent="save">
        <label>Họ tên<input v-model="form.name" class="input" required data-autofocus /></label>
        <label>Email<input v-model="form.email" class="input" type="email" required /></label>
        <label>
          Vai trò
          <select v-model="form.role" class="input">
            <option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
          </select>
        </label>
        <label v-if="!form.id">Mật khẩu tạm thời<input v-model="form.password" class="input" type="password" minlength="8" required /></label>

        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="resetForm">{{ form.id ? 'Khôi phục dữ liệu' : 'Làm mới form' }}</button>
          <button class="button ghost-button" type="button" @click="closeEditorDialog">Hủy</button>
          <button class="button primary-button" type="submit">Lưu nhân sự</button>
        </div>
      </form>
    </AppDialog>

    <AppDialog
      v-if="isPasswordDialogOpen"
      title="Đặt lại mật khẩu"
      description="Mật khẩu mới cần tối thiểu 8 ký tự và sẽ áp dụng ngay cho tài khoản nhân sự đã chọn."
      max-width="30rem"
      :close-on-backdrop="false"
      :close-on-escape="false"
      @close="closePasswordDialog"
    >
      <form class="form-stack" @submit.prevent="resetPassword">
        <label>Mật khẩu mới<input v-model="passwordForm.password" class="input" type="password" minlength="8" required data-autofocus /></label>

        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="closePasswordDialog">Hủy</button>
          <button class="button primary-button" type="submit">Cập nhật mật khẩu</button>
        </div>
      </form>
    </AppDialog>
  </section>
</template>
