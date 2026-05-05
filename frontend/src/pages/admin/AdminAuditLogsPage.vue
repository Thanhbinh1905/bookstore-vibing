<script setup>
import { computed, onMounted } from "vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatDateTime } from "../../utils/formatters";

const operations = useAdminOperationsStore();
const columns = [
  { key: "createdAt", label: "Thời gian", type: "date" },
  { key: "actor_role", label: "Vai trò" },
  { key: "action", label: "Hành động" },
  { key: "target_type", label: "Loại dữ liệu" },
  { key: "target_id", label: "Mã đối tượng" },
];

onMounted(() => operations.loadAuditLogs());
const rows = computed(() => operations.auditLogs || []);
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Nhật ký</p>
      <h1>Audit log hệ thống</h1>
    </div>
    <AdminDataTable :columns="columns" :rows="rows">
      <template #createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template>
    </AdminDataTable>
  </section>
</template>
