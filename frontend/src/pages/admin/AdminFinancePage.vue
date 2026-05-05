<script setup>
import { computed, onMounted } from "vue";
import AdminMetricCard from "../../components/admin/AdminMetricCard.vue";
import AdminDataTable from "../../components/admin/AdminDataTable.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, formatDateTime, statusLabel } from "../../utils/formatters";

const operations = useAdminOperationsStore();
onMounted(() => operations.load());
const profit = computed(() => operations.orders.filter((order) => order.status === "Completed").reduce((sum, order) => sum + order.totalMoney * 0.42, 0));
const completedOrders = computed(() => operations.orders.filter((order) => order.status === "Completed"));
const averageOrderValue = computed(() => completedOrders.value.length ? operations.revenue.total / completedOrders.value.length : 0);
const columns = [{ key: "orderCode", label: "Mã đơn" }, { key: "status", label: "Trạng thái" }, { key: "totalMoney", label: "Doanh thu", type: "number" }, { key: "createdAt", label: "Ngày", type: "date" }];

function downloadCsv() {
  const blob = new Blob([operations.exportFinanceCsv()], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "qb-bookstore-finance.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Tài chính</p>
      <h1>Doanh thu và đối soát đơn hàng</h1>
      <p>Theo dõi doanh thu từ đơn hoàn tất. Các chỉ số lợi nhuận hiện là ước tính POC và cần đối soát kế toán trước khi dùng vận hành thật.</p>
    </div>
    <div class="metric-grid">
      <AdminMetricCard label="Doanh thu xác nhận" :value="formatCurrency(operations.revenue.total)" :note="`${completedOrders.length} đơn hoàn tất`" tone="primary" />
      <AdminMetricCard label="Giá trị đơn trung bình" :value="formatCurrency(averageOrderValue)" note="Tính trên đơn hoàn tất" />
      <AdminMetricCard label="Lợi nhuận tham khảo" :value="formatCurrency(profit)" note="Tạm tính theo 42% biên gộp" tone="warning" />
    </div>
    <div class="catalog-toolbar finance-toolbar">
      <p class="muted-text">Bảng dưới đây dùng cho rà soát đơn và xuất dữ liệu CSV.</p>
      <button class="button primary-button" type="button" @click="downloadCsv">Xuất báo cáo CSV</button>
    </div>
    <AdminDataTable :columns="columns" :rows="operations.orders"><template #status="{ row }">{{ statusLabel(row.status) }}</template><template #totalMoney="{ row }">{{ formatCurrency(row.totalMoney) }}</template><template #createdAt="{ row }">{{ formatDateTime(row.createdAt) }}</template></AdminDataTable>
  </section>
</template>
