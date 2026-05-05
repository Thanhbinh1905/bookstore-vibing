<script setup>
import { onMounted, onUnmounted } from "vue";
import { RouterLink } from "vue-router";
import { useClientOrdersStore } from "../../stores/clientOrders";
import { formatCurrency, statusLabel } from "../../utils/formatters";

const orders = useClientOrdersStore();
onMounted(() => orders.startPolling());
onUnmounted(() => orders.stopPolling());
</script>

<template>
  <section class="client-page">
    <div class="section-heading"><h1>Lịch sử đơn hàng</h1><p>Theo dõi trạng thái mua hàng mới nhất.</p></div>
    <div v-if="orders.status === 'loading'" class="panel">Đang tải đơn hàng...</div>
    <div v-else-if="!orders.orders.length" class="panel empty-panel">Bạn chưa có đơn hàng nào.</div>
    <div v-else class="order-history">
      <RouterLink v-for="order in orders.sortedOrders" :key="order.id" class="order-card" :to="`/client/orders/${order.id}`">
        <span class="status-chip">{{ statusLabel(order.status) }}</span>
        <strong>{{ order.orderCode }}</strong>
        <span>{{ order.items.length }} sản phẩm</span>
        <b>{{ formatCurrency(order.totalMoney) }}</b>
      </RouterLink>
    </div>
  </section>
</template>
