<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";
import ClientQuantityStepper from "./ClientQuantityStepper.vue";
import { useCartStore } from "../../stores/cart";
import { formatCurrency } from "../../utils/formatters";

const cart = useCartStore();
const isOpen = ref(false);
</script>

<template>
  <aside class="floating-cart" aria-label="Giỏ hàng nổi">
    <button class="floating-cart-button" type="button" :aria-expanded="isOpen" @click="isOpen = !isOpen">
      Giỏ hàng
      <span v-if="cart.count" class="pill">{{ cart.count }}</span>
    </button>

    <section v-if="isOpen" class="floating-cart-panel" aria-live="polite">
      <div class="mini-line">
        <strong>Giỏ hàng</strong>
        <button class="link-button" type="button" @click="isOpen = false">Đóng</button>
      </div>

      <div v-if="!cart.items.length" class="empty-panel">Chưa có sách trong giỏ.</div>
      <div v-else class="cart-mini-list">
        <article v-for="item in cart.items" :key="item.id" class="cart-mini-item">
          <span>{{ item.title }}</span>
          <ClientQuantityStepper :model-value="item.orderQuantity" @update:model-value="cart.updateQuantity(item.id, $event)" />
          <strong>{{ formatCurrency(item.price * item.orderQuantity) }}</strong>
          <button class="link-button" type="button" @click="cart.removeBook(item.id)">Xóa</button>
        </article>
        <div class="mini-line cart-total"><span>Tổng cộng</span><strong>{{ formatCurrency(cart.total) }}</strong></div>
        <RouterLink class="button primary-button" to="/client/checkout" @click="isOpen = false">Thanh toán</RouterLink>
      </div>
    </section>
  </aside>
</template>
