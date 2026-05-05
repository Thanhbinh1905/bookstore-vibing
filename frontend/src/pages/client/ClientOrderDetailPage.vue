<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import ClientOrderTimeline from "../../components/client/ClientOrderTimeline.vue";
import { useClientOrdersStore } from "../../stores/clientOrders";
import { formatCurrency, statusLabel } from "../../utils/formatters";

const route = useRoute();
const orders = useClientOrdersStore();
const order = computed(() => orders.getOrderById(route.params.id));
onMounted(() => orders.fetchOrder(route.params.id));
</script>

<template>
  <section class="client-page" v-if="order">
    <div class="section-heading"><h1>{{ order.orderCode }}</h1><p>{{ statusLabel(order.status) }} · {{ formatCurrency(order.totalMoney) }}</p></div>
    <div class="detail-layout two-column">
      <div class="panel">
        <h2>Sản phẩm</h2>
        <article v-for="item in order.items" :key="item.id" class="mini-line">
          <span>{{ item.title }}</span><strong>{{ item.orderQuantity }} × {{ formatCurrency(item.price) }}</strong>
        </article>
      </div>
      <div class="panel">
        <h2>Tiến trình</h2>
        <ClientOrderTimeline :order="order" />
      </div>
    </div>
  </section>
  <section v-else class="client-page panel">Không tìm thấy đơn hàng.</section>
</template>
