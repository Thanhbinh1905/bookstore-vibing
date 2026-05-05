<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import ClientOrderTimeline from "../../components/client/ClientOrderTimeline.vue";
import { useAdminOperationsStore } from "../../stores/adminOperations";
import { formatCurrency, orderStatuses, statusLabel } from "../../utils/formatters";

const route = useRoute();
const operations = useAdminOperationsStore();
const order = computed(() => operations.orders.find((entry) => entry.id === route.params.id));
const statuses = orderStatuses;

onMounted(() => operations.load());
</script>

<template>
  <section class="admin-page" v-if="order">
    <div class="admin-page-heading"><p class="eyebrow">Chi tiết đơn hàng</p><h1>{{ order.orderCode }}</h1></div>
    <div class="admin-grid two-column">
      <div class="panel"><h2>Khách hàng</h2><p>{{ order.customerName }}</p><p>{{ order.customerEmail }}</p><p>{{ order.payment }}</p><p>{{ order.shippingAddress }}</p></div>
      <div class="panel form-stack"><h2>Trạng thái</h2><select class="input" :value="order.status" @change="operations.updateOrderStatus(order.id, $event.target.value)"><option v-for="status in statuses" :key="status" :value="status">{{ statusLabel(status) }}</option></select></div>
      <div class="panel"><h2>Sản phẩm</h2><article v-for="item in order.items" :key="item.title" class="mini-line"><span>{{ item.title }}</span><strong>{{ item.orderQuantity }} × {{ formatCurrency(item.price) }}</strong></article><div class="mini-line"><span>Tổng cộng</span><strong>{{ formatCurrency(order.totalMoney) }}</strong></div></div>
      <div class="panel"><h2>Tiến trình</h2><ClientOrderTimeline :order="order" /></div>
    </div>
  </section>
  <section v-else class="admin-page panel">Không tìm thấy đơn hàng. Vui lòng quay lại danh sách sau khi dữ liệu tải xong.</section>
</template>
