<script setup>
import { onMounted } from "vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency } from "../../utils/formatters";

const operations = useAdminOperationsStore();
const columns = [{ key: "name", label: "Khách hàng" }, { key: "email", label: "Email" }, { key: "orders", label: "Số đơn", type: "number" }, { key: "spent", label: "Chi tiêu", type: "number" }, { key: "segment", label: "Nhóm" }];
onMounted(() => operations.load());
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading"><p class="eyebrow">Khách hàng</p><h1>Quản lý khách hàng</h1></div>
    <AdminDataTable :columns="columns" :rows="operations.customers">
      <template #spent="{ row }">{{ formatCurrency(row.spent) }}</template>
      <template #segment="{ row }"><span class="status-chip">{{ row.segment }}</span></template>
    </AdminDataTable>
  </section>
</template>
