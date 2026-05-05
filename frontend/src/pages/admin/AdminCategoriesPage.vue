<script setup>
import { onMounted, reactive } from "vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";

const operations = useAdminOperationsStore();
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
  Object.assign(form, { id: "", name: "", slug: "", description: "", sortOrder: 10, isActive: true, isPublic: true });
}

function edit(category) {
  Object.assign(form, category);
}

async function save() {
  await operations.saveCategory({ ...form, sortOrder: Number(form.sortOrder) });
  resetForm();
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

    <div class="admin-grid product-grid">
      <div class="panel">
        <AdminDataTable :columns="columns" :rows="operations.categories">
          <template #isPublic="{ row }">{{ row.isPublic ? 'Công khai' : 'Ẩn' }}</template>
          <template #isActive="{ row }">{{ row.isActive ? 'Có' : 'Không' }}</template>
          <template #actions="{ row }">
            <button class="link-button" type="button" @click="edit(row)">Sửa</button>
            <button class="link-button danger-text" type="button" @click="remove(row)">Ẩn</button>
          </template>
        </AdminDataTable>
      </div>

      <form class="panel form-stack" @submit.prevent="save">
        <h2>{{ form.id ? 'Cập nhật danh mục' : 'Tạo danh mục' }}</h2>
        <label>Tên danh mục<input v-model="form.name" class="input" required /></label>
        <label>Slug<input v-model="form.slug" class="input" placeholder="tu-dong-tao-neu-de-trong" /></label>
        <label>Mô tả<textarea v-model="form.description" class="input" rows="4"></textarea></label>
        <label>Thứ tự hiển thị<input v-model="form.sortOrder" class="input" type="number" /></label>
        <label class="check-line"><input v-model="form.isPublic" type="checkbox" />Hiển thị trên storefront</label>
        <label class="check-line"><input v-model="form.isActive" type="checkbox" />Đang hoạt động</label>
        <button class="button primary-button" type="submit">Lưu danh mục</button>
        <button class="button ghost-button" type="button" @click="resetForm">Làm mới form</button>
      </form>
    </div>
  </section>
</template>
