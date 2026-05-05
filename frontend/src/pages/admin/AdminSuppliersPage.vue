<script setup>
import { onMounted, reactive } from "vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, formatDateTime, normalizeCurrencyValue } from "../../utils/formatters";

const operations = useAdminOperationsStore();
const supplier = reactive({ name: "", contact: "", leadTime: 7 });
const goods = reactive({ supplierId: "", productId: "", quantity: 10, cost: 120000 });
const supplierColumns = [{ key: "name", label: "Nhà cung cấp" }, { key: "contact", label: "Liên hệ" }, { key: "leadTime", label: "Lead time", type: "number" }];
const importColumns = [{ key: "supplierName", label: "Nhà cung cấp" }, { key: "productTitle", label: "Sản phẩm" }, { key: "quantity", label: "SL", type: "number" }, { key: "cost", label: "Giá vốn", type: "number" }, { key: "createdAt", label: "Ngày", type: "date" }];
onMounted(() => operations.load());
function addSupplier() { operations.addSupplier({ ...supplier }); Object.assign(supplier, { name: "", contact: "", leadTime: 7 }); }
function importGoods() { operations.importGoods({ ...goods, cost: normalizeCurrencyValue(goods.cost) }); }
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading"><p class="eyebrow">Chuỗi cung ứng</p><h1>Nhà cung cấp và nhập kho</h1></div>
    <div class="admin-grid two-column">
      <form class="panel form-stack" @submit.prevent="addSupplier"><h2>Nhà cung cấp</h2><input v-model="supplier.name" class="input" placeholder="Tên nhà cung cấp" required /><input v-model="supplier.contact" class="input" placeholder="Liên hệ" /><input v-model="supplier.leadTime" class="input" type="number" placeholder="Số ngày giao" /><button class="button primary-button">Thêm nhà cung cấp</button></form>
      <form class="panel form-stack" @submit.prevent="importGoods"><h2>Nhập kho</h2><select v-model="goods.supplierId" class="input" required><option value="" disabled>Nhà cung cấp</option><option v-for="entry in operations.suppliers" :key="entry.id" :value="entry.id">{{ entry.name }}</option></select><select v-model="goods.productId" class="input" required><option value="" disabled>Sản phẩm</option><option v-for="product in operations.products" :key="product.id" :value="product.id">{{ product.title }}</option></select><input v-model="goods.quantity" class="input" type="number" /><label>Giá vốn nhập (VND)<input v-model="goods.cost" class="input" type="number" step="1000" min="0" /></label><button class="button primary-button">Ghi nhận nhập kho</button></form>
    </div>
    <AdminDataTable :columns="supplierColumns" :rows="operations.suppliers" />
    <AdminDataTable :columns="importColumns" :rows="operations.imports"><template #cost="{ row }">{{ formatCurrency(row.cost) }}</template><template #createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template></AdminDataTable>
  </section>
</template>
