<script setup>
import { onMounted, reactive, ref } from "vue";
import AdminActionMenu from "../../components/admin/AdminActionMenu.vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import AppDialog from "../../components/ui/AppDialog.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";

const operations = useAdminOperationsStore();
const isDialogOpen = ref(false);
const initialFormSnapshot = ref(null);
const form = reactive({ id: "", name: "", slug: "", description: "", sortOrder: 10, isActive: true, isPublic: true });
const columns = [
  { key: "name", label: "Danh mục" },
  { key: "slug", label: "Slug" },
  { key: "sortOrder", label: "Thứ tự", type: "number" },
  { key: "isPublic", label: "Hiển thị" },
  { key: "isActive", label: "Hoạt động" },
];

onMounted(() => operations.loadCategories());

function resetForm() {
  Object.assign(form, initialFormSnapshot.value || { id: "", name: "", slug: "", description: "", sortOrder: 10, isActive: true, isPublic: true });
}

function openCreateDialog() {
  initialFormSnapshot.value = null;
  Object.assign(form, { id: "", name: "", slug: "", description: "", sortOrder: 10, isActive: true, isPublic: true });
  isDialogOpen.value = true;
}

function closeDialog() {
  isDialogOpen.value = false;
  initialFormSnapshot.value = null;
  Object.assign(form, { id: "", name: "", slug: "", description: "", sortOrder: 10, isActive: true, isPublic: true });
}

function scheduleDialogOpen() {
  window.setTimeout(() => {
    isDialogOpen.value = true;
  }, 0);
}

function edit(category) {
  Object.assign(form, category);
  initialFormSnapshot.value = { ...category };
  scheduleDialogOpen();
}

async function save() {
  await operations.saveCategory({ ...form, sortOrder: Number(form.sortOrder) });
  closeDialog();
}

async function remove(category) {
  await operations.deleteCategory(category.id);
  if (form.id === category.id) resetForm();
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Phân loại catalog</p>
      <h1>Danh mục marketplace</h1>
      <p>Quản lý nhóm sản phẩm dùng cho điều hướng, lọc danh mục và báo cáo sau này.</p>
    </div>

    <div class="form-stack">
      <div class="panel">
        <div class="panel-toolbar">
          <p class="muted-text">Danh mục được dùng cho storefront, lọc sản phẩm và đồng bộ báo cáo vận hành.</p>
          <button class="button primary-button" type="button" @click="openCreateDialog">Thêm danh mục</button>
        </div>

        <AdminDataTable :columns="columns" :rows="operations.categories">
          <template #isPublic="{ row }">{{ row.isPublic ? 'Công khai' : 'Ẩn' }}</template>
          <template #isActive="{ row }">{{ row.isActive ? 'Có' : 'Không' }}</template>
          <template #actions="{ row }">
            <AdminActionMenu label="Mở thao tác danh mục">
              <template #default="{ close }">
                <button type="button" @click="edit(row); close(true)">Sửa</button>
                <button class="danger-text" type="button" @click="remove(row); close(true)">Ẩn</button>
              </template>
            </AdminActionMenu>
          </template>
        </AdminDataTable>
      </div>
    </div>

    <AppDialog
      v-if="isDialogOpen"
      :title="form.id ? 'Cập nhật danh mục' : 'Tạo danh mục'"
      description="Form danh mục chuyển sang modal để phần bảng luôn là trọng tâm chính của màn hình quản trị."
      max-width="36rem"
      :close-on-backdrop="false"
      :close-on-escape="false"
      @close="closeDialog"
    >
      <form class="form-stack" @submit.prevent="save">
        <label>Tên danh mục<input v-model="form.name" class="input" required data-autofocus /></label>
        <label>Slug<input v-model="form.slug" class="input" placeholder="tu-dong-tao-neu-de-trong" /></label>
        <label>Mô tả<textarea v-model="form.description" class="input" rows="4"></textarea></label>
        <label>Thứ tự hiển thị<input v-model="form.sortOrder" class="input" type="number" /></label>
        <label class="check-line"><input v-model="form.isPublic" type="checkbox" />Hiển thị trên storefront</label>
        <label class="check-line"><input v-model="form.isActive" type="checkbox" />Đang hoạt động</label>

        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="resetForm">{{ form.id ? 'Khôi phục dữ liệu' : 'Làm mới form' }}</button>
          <button class="button ghost-button" type="button" @click="closeDialog">Hủy</button>
          <button class="button primary-button" type="submit">Lưu danh mục</button>
        </div>
      </form>
    </AppDialog>
  </section>
</template>
