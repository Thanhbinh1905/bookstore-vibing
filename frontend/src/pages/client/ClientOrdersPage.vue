<script setup>
import { onMounted, onUnmounted } from "vue";
import { RouterLink } from "vue-router";
import { useClientOrdersStore } from "../../stores/clientOrders";
import { formatCurrency, formatDateTime, statusLabel } from "../../utils/formatters";

const orders = useClientOrdersStore();
onMounted(() => orders.startPolling());
onUnmounted(() => orders.stopPolling());
</script>

<template>
  <section class="client-page">
    <div class="section-heading order-page-heading"><p class="eyebrow">Đơn hàng</p><h1>Lịch sử đơn hàng</h1><p>Theo dõi trạng thái mua hàng mới nhất.</p></div>
    <div v-if="orders.status === 'loading'" class="panel">Đang tải đơn hàng...</div>
    <div v-else-if="!orders.orders.length" class="panel empty-panel">Bạn chưa có đơn hàng nào.</div>
    <div v-else class="order-history">
      <RouterLink v-for="order in orders.sortedOrders" :key="order.id" class="order-card order-history-card" :to="`/client/orders/${order.id}`">
        <div class="order-card-head">
          <div class="order-card-heading">
            <strong>{{ order.orderCode }}</strong>
            <small>{{ formatDateTime(order.createdAt) }}</small>
          </div>
          <span class="status-chip order-status-chip">{{ statusLabel(order.status) }}</span>
        </div>
        <div class="order-card-meta">
          <span>{{ order.items.length }} sản phẩm</span>
          <b class="order-card-total">{{ formatCurrency(order.totalMoney) }}</b>
        </div>
      </RouterLink>
    </div>
  </section>
</template>
