<script setup>
import { RouterLink } from "vue-router";
import ClientQuantityStepper from "../../components/client/ClientQuantityStepper.vue";
import { useCartStore } from "../../stores/cart";
import { formatCurrency } from "../../utils/formatters";

const cart = useCartStore();
</script>

<template>
  <section class="client-page">
    <div class="section-heading"><h1>Giỏ hàng của bạn</h1><p>Kiểm tra đầu sách, số lượng và tạm tính trước khi chuyển sang thanh toán.</p></div>
    <div v-if="!cart.items.length" class="panel empty-panel">
      <h2>Giỏ hàng đang trống.</h2>
      <p>Khám phá catalog để thêm những cuốn sách phù hợp với nhu cầu đọc của bạn.</p>
      <RouterLink class="button primary-button" to="/client/books">Khám phá sách</RouterLink>
    </div>
    <div v-else class="cart-layout">
      <div class="cart-list">
        <article v-for="item in cart.items" :key="item.id" class="cart-line">
          <img :src="item.imgSrc" :alt="item.title" />
          <div><h3>{{ item.title }}</h3><p>{{ item.author }}</p></div>
          <ClientQuantityStepper :model-value="item.orderQuantity" @update:model-value="cart.updateQuantity(item.id, $event)" />
          <strong>{{ formatCurrency(item.price * item.orderQuantity) }}</strong>
          <button class="link-button" type="button" @click="cart.removeBook(item.id)">Xóa</button>
        </article>
      </div>
      <aside class="summary-card">
        <h3>Tóm tắt giỏ hàng</h3>
        <span>{{ cart.count }} sản phẩm</span>
        <strong>{{ formatCurrency(cart.total) }}</strong>
        <p class="muted-text">Phí vận chuyển và phương thức thanh toán sẽ được xác nhận ở bước tiếp theo.</p>
        <RouterLink class="button primary-button full-button" to="/client/checkout">Thanh toán</RouterLink>
      </aside>
    </div>
  </section>
</template>
