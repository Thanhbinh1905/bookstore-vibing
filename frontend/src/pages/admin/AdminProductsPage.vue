<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, normalizeCurrencyValue } from "../../utils/formatters";

const operations = useAdminOperationsStore();
const selected = ref([]);
const form = reactive({ id: "", title: "", author: "", price: 0, stock: 10, lowStockThreshold: 7, category: "Technical", primaryCategoryId: "", tagsText: "", cost: 0, description: "", sku: "", publisher: "QB BookStore", pages: 100 });
const columns = [
  { key: "title", label: "Sản phẩm" },
  { key: "category", label: "Danh mục" },
  { key: "stock", label: "Tồn kho", type: "number" },
  { key: "price", label: "Giá", type: "number" },
  { key: "active", label: "Đang bán" },
];

onMounted(() => operations.load());
const lowStock = computed(() => operations.lowStockProducts.map((product) => product.id));

function edit(product) { Object.assign(form, product, { tagsText: (product.tags || []).join(", ") }); }
function save() { operations.saveProduct({ ...form, price: normalizeCurrencyValue(form.price), stock: Number(form.stock), cost: normalizeCurrencyValue(form.cost), pages: Number(form.pages) }); }
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading"><p class="eyebrow">Kho hàng</p><h1>Sản phẩm và tồn kho</h1></div>
    <div class="admin-grid product-grid">
      <div class="panel">
        <div class="bulk-actions"><button class="button ghost-button" @click="operations.bulkSetActive(selected, true)">Mở bán mục đã chọn</button><button class="button ghost-button" @click="operations.bulkSetActive(selected, false)">Tạm ngừng mục đã chọn</button></div>
        <AdminDataTable :columns="columns" :rows="operations.products">
          <template #title="{ row }"><label class="check-line"><input v-model="selected" type="checkbox" :value="row.id" />{{ row.title }}</label></template>
          <template #stock="{ row }"><span :class="['status-chip', lowStock.includes(row.id) && 'danger-chip']">{{ row.stock }}</span></template>
          <template #price="{ row }">{{ formatCurrency(row.price) }}</template>
          <template #active="{ row }">{{ row.active ? 'Có' : 'Không' }}</template>
          <template #actions="{ row }"><button class="link-button" type="button" @click="edit(row)">Sửa</button></template>
        </AdminDataTable>
      </div>
      <form class="panel form-stack" @submit.prevent="save">
        <h2>Thông tin sản phẩm</h2>
        <label>Tên sách<input v-model="form.title" class="input" required /></label>
        <label>Tác giả<input v-model="form.author" class="input" required /></label>
        <label>SKU/ISBN<input v-model="form.sku" class="input" /></label>
        <label>Danh mục chính<select v-model="form.primaryCategoryId" class="input"><option value="">Chọn danh mục</option><option v-for="category in operations.categories" :key="category.id" :value="category.id">{{ category.name }}</option></select></label>
        <label>Tags<input v-model="form.tagsText" class="input" placeholder="staff-pick, best-seller" /></label>
        <label>Mô tả<textarea v-model="form.description" class="input" rows="3"></textarea></label>
        <label>Giá bán (VND)<input v-model="form.price" class="input" type="number" step="1000" min="0" /></label>
        <label>Tồn kho<input v-model="form.stock" class="input" type="number" /></label>
        <label>Giá vốn (VND)<input v-model="form.cost" class="input" type="number" step="1000" min="0" /></label>
        <button class="button primary-button" type="submit">Lưu sản phẩm</button>
      </form>
    </div>
  </section>
</template>
