<script setup>
import { onMounted, reactive, ref } from "vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminAuthStore } from "../../stores/adminAuth";
import { useAdminOperationsStore } from "../../stores/adminOperations";

const auth = useAdminAuthStore();
const operations = useAdminOperationsStore();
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
  Object.assign(form, { id: "", name: "", email: "", role: "Staff", password: "" });
}

function edit(staff) {
  Object.assign(form, { id: staff.id, name: staff.name, email: staff.email, role: staff.role, password: "" });
  message.value = "";
  error.value = "";
}

function startPasswordReset(staff) {
  Object.assign(passwordForm, { id: staff.id, password: "" });
  message.value = "";
  error.value = "";
}

async function save() {
  error.value = "";
  message.value = "";
  try {
    await operations.saveStaff({ ...form });
    message.value = form.id ? "Đã cập nhật tài khoản nhân sự." : "Đã tạo tài khoản nhân sự.";
    resetForm();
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
    Object.assign(passwordForm, { id: "", password: "" });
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

    <div class="admin-grid product-grid">
      <div class="panel">
        <AdminDataTable :columns="columns" :rows="operations.staff">
          <template #role="{ row }"><span class="role-chip">{{ row.role }}</span></template>
          <template #actions="{ row }">
            <button class="link-button" type="button" @click="edit(row)">Sửa</button>
            <button class="link-button" type="button" @click="startPasswordReset(row)">Mật khẩu</button>
            <button class="link-button danger-text" type="button" :disabled="row.id === auth.adminId" @click="remove(row)">Xóa</button>
          </template>
        </AdminDataTable>
      </div>

      <div class="panel form-stack">
        <form class="form-stack" @submit.prevent="save">
          <h2>{{ form.id ? 'Cập nhật nhân sự' : 'Thêm nhân sự' }}</h2>
          <label>Họ tên<input v-model="form.name" class="input" required /></label>
          <label>Email<input v-model="form.email" class="input" type="email" required /></label>
          <label>Vai trò
            <select v-model="form.role" class="input">
              <option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
            </select>
          </label>
          <label v-if="!form.id">Mật khẩu tạm thời<input v-model="form.password" class="input" type="password" minlength="8" required /></label>
          <button class="button primary-button" type="submit">Lưu nhân sự</button>
          <button class="button ghost-button" type="button" @click="resetForm">Làm mới form</button>
        </form>

        <form v-if="passwordForm.id" class="form-stack" @submit.prevent="resetPassword">
          <h2>Đặt lại mật khẩu</h2>
          <label>Mật khẩu mới<input v-model="passwordForm.password" class="input" type="password" minlength="8" required /></label>
          <button class="button primary-button" type="submit">Cập nhật mật khẩu</button>
          <button class="button ghost-button" type="button" @click="passwordForm.id = ''">Hủy</button>
        </form>
      </div>
    </div>
  </section>
</template>
