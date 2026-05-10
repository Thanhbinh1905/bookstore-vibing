<script setup>
import { computed, onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import AdminActionMenu from "../../components/admin/AdminActionMenu.vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, formatDateTime, orderStatuses, statusLabel } from "../../utils/formatters";

const operations = useAdminOperationsStore();
const status = ref("All");
const statuses = ["All", ...orderStatuses];
const columns = [
  { key: "orderCode", label: "Mã đơn" },
  { key: "customerName", label: "Khách hàng" },
  { key: "status", label: "Trạng thái" },
  { key: "totalMoney", label: "Tổng tiền", type: "number" },
  { key: "createdAt", label: "Ngày tạo", type: "date" },
];

onMounted(() => operations.load());
const rows = computed(() => status.value === "All" ? operations.orders : operations.orders.filter((order) => order.status === status.value));
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading"><p class="eyebrow">Đơn hàng</p><h1>Quản lý vòng đời đơn hàng</h1></div>
    <div class="catalog-toolbar"><select v-model="status" class="input"><option v-for="entry in statuses" :key="entry" :value="entry">{{ entry === 'All' ? 'Tất cả' : statusLabel(entry) }}</option></select></div>
    <AdminDataTable :columns="columns" :rows="rows">
      <template #status="{ row }"><span class="status-chip">{{ statusLabel(row.status) }}</span></template>
      <template #totalMoney="{ row }">{{ formatCurrency(row.totalMoney) }}</template>
      <template #createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template>
      <template #actions="{ row }">
        <AdminActionMenu label="Mở thao tác đơn hàng">
          <template #default="{ close }">
            <RouterLink :to="`/admin/orders/${row.id}`" @click="close()">Chi tiết</RouterLink>
          </template>
        </AdminActionMenu>
      </template>
    </AdminDataTable>
  </section>
</template>
