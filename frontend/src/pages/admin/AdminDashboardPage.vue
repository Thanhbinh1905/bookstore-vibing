<script setup>
import { computed, onMounted, ref } from "vue";
import AdminChartCard from "../../components/admin/AdminChartCard.vue";
import AdminMetricCard from "../../components/admin/AdminMetricCard.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, statusLabel } from "../../utils/formatters";

const operations = useAdminOperationsStore();
onMounted(() => operations.load());

const statuses = ["Pending", "Confirmed", "Shipping", "Completed", "Cancelled"];
const dayInMs = 24 * 60 * 60 * 1000;

function formatLocalDate(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const endDate = ref(formatLocalDate(new Date()));
const startDate = ref(formatLocalDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000)));
const isInvalidDateRange = computed(() => startDate.value > endDate.value);

function isInRange(value) {
  const time = new Date(value).getTime();
  const start = new Date(`${startDate.value}T00:00:00`).getTime();
  const end = new Date(`${endDate.value}T23:59:59`).getTime();
  return time >= start && time <= end;
}

function isInPreviousRange(value) {
  const time = new Date(value).getTime();
  const start = new Date(`${startDate.value}T00:00:00`).getTime();
  const end = new Date(`${endDate.value}T23:59:59`).getTime();
  const rangeLength = Math.max(dayInMs, end - start + 1);
  return time >= start - rangeLength && time < start;
}

function dateKey(value) {
  return formatLocalDate(value);
}

function shortDate(value) {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(new Date(value));
}

function compareText(current, previous, suffix = "") {
  if (!previous && !current) return "Chưa có dữ liệu";
  if (!previous) return "+100% so với kỳ trước";
  const change = ((current - previous) / previous) * 100;
  const sign = change >= 0 ? "+" : "";
  return `${sign}${Math.round(change)}%${suffix}`;
}

function trendFor(current, previous, inverse = false) {
  if (current === previous) return "neutral";
  const improved = inverse ? current < previous : current > previous;
  return improved ? "up" : "down";
}

const filteredOrders = computed(() => (isInvalidDateRange.value ? [] : operations.orders.filter((order) => isInRange(order.createdAt))));
const completedOrders = computed(() => filteredOrders.value.filter((order) => order.status === "Completed"));
const previousOrders = computed(() => (isInvalidDateRange.value ? [] : operations.orders.filter((order) => isInPreviousRange(order.createdAt))));
const previousCompletedOrders = computed(() => previousOrders.value.filter((order) => order.status === "Completed"));
const rangeRevenue = computed(() => completedOrders.value.reduce((sum, order) => sum + order.totalMoney, 0));
const previousRevenue = computed(() => previousCompletedOrders.value.reduce((sum, order) => sum + order.totalMoney, 0));
const averageOrderValue = computed(() => completedOrders.value.length ? rangeRevenue.value / completedOrders.value.length : 0);
const previousAverageOrderValue = computed(() => previousCompletedOrders.value.length ? previousRevenue.value / previousCompletedOrders.value.length : 0);
const statusCounts = computed(() => statuses.map((status) => filteredOrders.value.filter((order) => order.status === status).length));
const statusLabels = computed(() => statuses.map(statusLabel));
const pendingOrders = computed(() => filteredOrders.value.filter((order) => order.status === "Pending").length);
const previousPendingOrders = computed(() => previousOrders.value.filter((order) => order.status === "Pending").length);
const topProducts = computed(() => {
  const totals = new Map();
  for (const order of completedOrders.value) {
    for (const item of order.items) {
      const current = totals.get(item.title) || { title: item.title, quantity: 0, revenue: 0 };
      const quantity = Number(item.orderQuantity || 0);
      current.quantity += quantity;
      current.revenue += quantity * Number(item.price || 0);
      totals.set(item.title, current);
    }
  }
  return [...totals.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
});
const revenueTrend = computed(() => {
  const totals = new Map();
  for (const order of completedOrders.value) {
    const key = dateKey(order.createdAt);
    totals.set(key, (totals.get(key) || 0) + order.totalMoney);
  }
  return [...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-7);
});
const revenueTrendValues = computed(() => revenueTrend.value.map((entry) => entry[1]));
const revenueTrendLabels = computed(() => revenueTrend.value.map((entry) => shortDate(entry[0])));
const customerGrowth = computed(() => {
  const firstSeen = new Map();
  for (const order of filteredOrders.value) {
    const current = firstSeen.get(order.customerEmail);
    if (!current || new Date(order.createdAt) < new Date(current)) {
      firstSeen.set(order.customerEmail, order.createdAt);
    }
  }
  const daily = new Map();
  for (const value of firstSeen.values()) {
    const key = dateKey(value);
    daily.set(key, (daily.get(key) || 0) + 1);
  }
  return [...daily.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-7);
});
const customerGrowthValues = computed(() => customerGrowth.value.map((entry) => entry[1]));
const customerGrowthLabels = computed(() => customerGrowth.value.map((entry) => shortDate(entry[0])));
const topProductLabels = computed(() => topProducts.value.map((product) => product.title));
const topProductValues = computed(() => topProducts.value.map((product) => product.revenue));
</script>

<template>
  <section class="admin-page">
    <div class="admin-page-heading">
      <p class="eyebrow">Tổng quan kinh doanh</p>
      <h1>Hiệu quả bán hàng theo thời gian thực</h1>
      <p>Theo dõi doanh thu, đơn hàng, khách hàng và sản phẩm bán chạy trong một khoảng thời gian thống nhất.</p>
    </div>
    <div class="catalog-toolbar">
      <label>Từ ngày<input v-model="startDate" class="input" type="date" :max="endDate" /></label>
      <label>Đến ngày<input v-model="endDate" class="input" type="date" :min="startDate" /></label>
    </div>
    <p v-if="isInvalidDateRange" class="error-text" role="alert">Khoảng ngày không hợp lệ. Vui lòng chọn ngày bắt đầu sớm hơn hoặc bằng ngày kết thúc.</p>
    <div class="dashboard-kpi-grid">
      <AdminMetricCard
        class="dashboard-kpi-primary"
        label="Doanh thu trong kỳ"
        :value="formatCurrency(rangeRevenue)"
        :delta="compareText(rangeRevenue, previousRevenue)"
        :trend="trendFor(rangeRevenue, previousRevenue)"
        :note="`${completedOrders.length} đơn hoàn tất`"
        tone="primary"
      />
      <AdminMetricCard
        label="Giá trị đơn trung bình"
        :value="formatCurrency(averageOrderValue)"
        :delta="compareText(averageOrderValue, previousAverageOrderValue)"
        :trend="trendFor(averageOrderValue, previousAverageOrderValue)"
        note="Tính trên đơn hoàn tất"
      />
      <AdminMetricCard
        label="Đơn chờ xử lý"
        :value="String(pendingOrders)"
        :delta="compareText(pendingOrders, previousPendingOrders)"
        :trend="trendFor(pendingOrders, previousPendingOrders, true)"
        note="Cần ưu tiên xác nhận"
        tone="warning"
      />
      <AdminMetricCard label="Sắp hết hàng" :value="String(operations.lowStockProducts.length)" note="Cần nhập thêm" :tone="operations.lowStockProducts.length ? 'warning' : 'default'" />
    </div>
    <div class="dashboard-grid">
      <AdminChartCard title="Doanh thu theo ngày" subtitle="Chỉ tính đơn hoàn tất" type="line" :values="revenueTrendValues" :labels="revenueTrendLabels" :format-value="formatCurrency" />
      <AdminChartCard title="Phân bổ trạng thái đơn" subtitle="Tất cả đơn trong kỳ" type="distribution" :values="statusCounts" :labels="statusLabels" />
      <AdminChartCard title="Top sản phẩm theo doanh thu" subtitle="Doanh thu từ đơn hoàn tất" :values="topProductValues" :labels="topProductLabels" :format-value="formatCurrency" />
      <AdminChartCard title="Khách hàng mới" subtitle="Theo đơn hàng đầu tiên trong kỳ" :values="customerGrowthValues" :labels="customerGrowthLabels" />
      <div class="panel insight-panel">
        <h2>Việc cần xử lý</h2>
        <article v-for="product in topProducts" :key="product.title" class="mini-line">
          <span>{{ product.title }}</span>
          <strong>{{ product.quantity }} cuốn · {{ formatCurrency(product.revenue) }}</strong>
        </article>
        <p v-if="!topProducts.length">Chưa có sản phẩm bán chạy trong kỳ đã chọn.</p>
        <p class="muted-text">Trạng thái hiện tại: {{ statuses.map((status, index) => `${statusLabel(status)} ${statusCounts[index]}`).join(' · ') }}</p>
      </div>
    </div>
  </section>
</template>
