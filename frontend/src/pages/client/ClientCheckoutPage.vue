<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useClientOrdersStore } from "../../stores/clientOrders";
import { useCartStore } from "../../stores/cart";
import { formatCurrency } from "../../utils/formatters";

const orders = useClientOrdersStore();
const cart = useCartStore();
const router = useRouter();
const paymentMethod = ref("Thanh toán khi nhận hàng");
const deliveryNote = ref("");
const error = ref("");

async function submit() {
  error.value = "";
  try {
    const order = await orders.checkout({ paymentMethod: paymentMethod.value, deliveryNote: deliveryNote.value });
    router.push(`/client/orders/${order.id}`);
  } catch (checkoutError) {
    error.value = checkoutError.message;
  }
}
</script>

<template>
  <section class="client-page">
    <div class="checkout-grid">
      <form class="panel form-stack" @submit.prevent="submit">
        <p class="eyebrow">Thanh toán an toàn</p>
        <h1>Xác nhận đơn hàng</h1>
        <p class="muted-text">QB BookStore sẽ lưu đơn và dùng thông tin hồ sơ của bạn để giao hàng.</p>
        <label>Phương thức thanh toán<select v-model="paymentMethod" class="input"><option value="Thanh toán khi nhận hàng">Thanh toán khi nhận hàng</option><option value="Chuyển khoản ngân hàng">Chuyển khoản ngân hàng</option></select></label>
        <label>Ghi chú giao hàng<textarea v-model="deliveryNote" class="input" rows="4" placeholder="Tòa nhà, thời gian nhận hàng hoặc ghi chú hóa đơn"></textarea></label>
        <p v-if="error" class="danger-text">{{ error }}</p>
        <button class="button primary-button" type="submit">Xác nhận đặt hàng</button>
      </form>
      <aside class="summary-card">
        <h3>Tóm tắt đơn hàng</h3>
        <p>{{ cart.count }} sản phẩm</p>
        <strong>{{ formatCurrency(cart.total) }}</strong>
        <p class="muted-text">Bạn có thể kiểm tra trạng thái đơn trong mục Lịch sử đơn hàng sau khi đặt.</p>
      </aside>
    </div>
  </section>
</template>
