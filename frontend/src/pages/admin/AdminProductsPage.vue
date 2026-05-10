<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import AdminActionMenu from "../../components/admin/AdminActionMenu.vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import AppDialog from "../../components/ui/AppDialog.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, normalizeCurrencyValue } from "../../utils/formatters";

const operations = useAdminOperationsStore();
const selected = ref([]);
const isDialogOpen = ref(false);
const form = reactive(createEmptyForm());
const columns = [
  { key: "title", label: "Sản phẩm" },
  { key: "category", label: "Danh mục" },
  { key: "stock", label: "Tồn kho", type: "number" },
  { key: "price", label: "Giá", type: "number" },
  { key: "active", label: "Đang bán" },
];

onMounted(() => operations.load());

const lowStock = computed(() => operations.lowStockProducts.map((product) => product.id));

function createEmptyForm() {
  return {
    id: "",
    title: "",
    author: "",
    price: 0,
    stock: 10,
    lowStockThreshold: 7,
    category: "Technical",
    primaryCategoryId: "",
    tagsText: "",
    cost: 0,
    description: "",
    sku: "",
    publisher: "QB BookStore",
    pages: 100,
    active: true,
  };
}

function resetForm() {
  Object.assign(form, createEmptyForm());
}

function openCreateDialog() {
  resetForm();
  isDialogOpen.value = true;
}

function closeDialog() {
  isDialogOpen.value = false;
  resetForm();
}

function scheduleDialogOpen() {
  window.setTimeout(() => {
    isDialogOpen.value = true;
  }, 0);
}

function edit(product) {
  Object.assign(form, createEmptyForm(), product, {
    tagsText: (product.tags || []).join(", "),
  });
  scheduleDialogOpen();
}

async function save() {
  await operations.saveProduct({
    ...form,
    price: normalizeCurrencyValue(form.price),
    stock: Number(form.stock),
    cost: normalizeCurrencyValue(form.cost),
    pages: Number(form.pages),
  });
  closeDialog();
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Kho hàng</p>
      <h1>Sản phẩm và tồn kho</h1>
    </div>

    <div class="form-stack">
      <div class="panel">
        <div class="panel-toolbar">
          <div class="bulk-actions">
            <button class="button ghost-button" type="button" @click="operations.bulkSetActive(selected, true)">Mở bán mục đã chọn</button>
            <button class="button ghost-button" type="button" @click="operations.bulkSetActive(selected, false)">Tạm ngừng mục đã chọn</button>
          </div>
          <button class="button primary-button" type="button" @click="openCreateDialog">Thêm sản phẩm</button>
        </div>

        <AdminDataTable :columns="columns" :rows="operations.products">
          <template #title="{ row }">
            <label class="check-line"><input v-model="selected" type="checkbox" :value="row.id" />{{ row.title }}</label>
          </template>
          <template #stock="{ row }">
            <span :class="['status-chip', lowStock.includes(row.id) && 'danger-chip']">{{ row.stock }}</span>
          </template>
          <template #price="{ row }">{{ formatCurrency(row.price) }}</template>
          <template #active="{ row }">{{ row.active ? 'Có' : 'Không' }}</template>
          <template #actions="{ row }">
            <AdminActionMenu label="Mở thao tác sản phẩm">
              <template #default="{ close }">
                <button type="button" @click="edit(row); close(true)">Sửa</button>
              </template>
            </AdminActionMenu>
          </template>
        </AdminDataTable>
      </div>
    </div>

    <AppDialog
      v-if="isDialogOpen"
      :title="form.id ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'"
      description="Biểu mẫu catalog đã được chuyển vào hộp thoại để bảng tồn kho thoáng hơn nhưng vẫn giữ nguyên luồng lưu dữ liệu hiện tại."
      max-width="46rem"
      :close-on-backdrop="false"
      :close-on-escape="false"
      @close="closeDialog"
    >
      <form class="form-stack" @submit.prevent="save">
        <div class="modal-form-grid">
          <label>Tên sách<input v-model="form.title" class="input" required data-autofocus /></label>
          <label>Tác giả<input v-model="form.author" class="input" required /></label>
          <label>SKU/ISBN<input v-model="form.sku" class="input" /></label>
          <label>
            Danh mục chính
            <select v-model="form.primaryCategoryId" class="input">
              <option value="">Chọn danh mục</option>
              <option v-for="category in operations.categories" :key="category.id" :value="category.id">{{ category.name }}</option>
            </select>
          </label>
          <label class="full-span">Tags<input v-model="form.tagsText" class="input" placeholder="staff-pick, best-seller" /></label>
          <label class="full-span">Mô tả<textarea v-model="form.description" class="input" rows="4"></textarea></label>
          <label>Giá bán (VND)<input v-model="form.price" class="input" type="number" step="1000" min="0" /></label>
          <label>Tồn kho<input v-model="form.stock" class="input" type="number" min="0" /></label>
          <label>Giá vốn (VND)<input v-model="form.cost" class="input" type="number" step="1000" min="0" /></label>
        </div>

        <div class="dialog-actions">
          <button class="button ghost-button" type="button" @click="closeDialog">Hủy</button>
          <button class="button primary-button" type="submit">Lưu sản phẩm</button>
        </div>
      </form>
    </AppDialog>
  </section>
</template>
