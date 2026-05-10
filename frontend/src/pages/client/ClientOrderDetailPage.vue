<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import ClientOrderTimeline from "../../components/client/ClientOrderTimeline.vue";
import { useClientOrdersStore } from "../../stores/clientOrders";
import { formatCurrency, formatDateTime, statusLabel } from "../../utils/formatters";

const route = useRoute();
const orders = useClientOrdersStore();
const order = computed(() => orders.getOrderById(route.params.id));
onMounted(() => orders.fetchOrder(route.params.id));
</script>

<template>
  <section class="client-page" v-if="order">
    <div class="section-heading order-detail-heading">
      <p class="eyebrow">Chi tiết đơn hàng</p>
      <div class="order-detail-header">
        <div>
          <h1>{{ order.orderCode }}</h1>
          <p>{{ formatDateTime(order.createdAt) }}</p>
        </div>
        <span class="status-chip order-status-chip">{{ statusLabel(order.status) }}</span>
      </div>
      <div class="order-detail-summary">
        <span>{{ order.items.length }} sản phẩm</span>
        <strong>{{ formatCurrency(order.totalMoney) }}</strong>
      </div>
    </div>
    <div class="detail-layout two-column">
      <div class="panel order-items-panel">
        <div class="order-panel-heading"><h2>Sản phẩm</h2><p>Kiểm tra lại danh sách đầu sách trong đơn.</p></div>
        <article v-for="item in order.items" :key="item.id" class="mini-line order-line-item">
          <div class="order-line-copy">
            <strong>{{ item.title }}</strong>
            <small>{{ item.orderQuantity }} × {{ formatCurrency(item.price) }}</small>
          </div>
          <b class="order-line-total">{{ formatCurrency(item.orderQuantity * item.price) }}</b>
        </article>
      </div>
      <div class="panel order-timeline-panel">
        <div class="order-panel-heading"><h2>Tiến trình</h2><p>Theo dõi các mốc xử lý của đơn hàng.</p></div>
        <ClientOrderTimeline :order="order" />
      </div>
    </div>
  </section>
  <section v-else class="client-page panel">Không tìm thấy đơn hàng.</section>
</template>
