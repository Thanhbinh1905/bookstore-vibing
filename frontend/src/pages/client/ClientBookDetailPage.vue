<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useBooksStore } from "../../stores/books";
import { useCartStore } from "../../stores/cart";
import { formatCurrency } from "../../utils/formatters";

const route = useRoute();
const booksStore = useBooksStore();
const cart = useCartStore();

onMounted(() => booksStore.fetchBook(route.params.id));

const book = computed(() => booksStore.activeBook);
</script>

<template>
  <section class="client-page" v-if="book">
    <div class="detail-layout">
      <div class="detail-cover"><img :src="book.imgSrc" :alt="book.title" /></div>
      <div class="detail-copy panel purchase-panel">
        <p class="eyebrow">{{ book.category || book.publisher }}</p>
        <h1>{{ book.title }}</h1>
        <p>Tác giả: {{ book.author }}</p>
        <div class="detail-metrics">
          <span><strong>{{ formatCurrency(book.price) }}</strong> Giá bán</span>
          <span><strong>{{ Number(book.stock || 0) > 0 ? 'Còn hàng' : 'Liên hệ' }}</strong> Tình trạng</span>
          <span><strong>{{ book.pages }}</strong> Trang</span>
          <span><strong>{{ book.isbn13 }}</strong> ISBN-13</span>
        </div>
        <p v-if="book.description">{{ book.description }}</p>
        <div class="trust-list">
          <span>Giao hàng toàn quốc</span>
          <span>Thanh toán khi nhận hàng</span>
          <span>Đổi trả nếu sách lỗi in ấn</span>
        </div>
        <button class="button primary-button full-button" type="button" @click="cart.addBook(book)">Thêm vào giỏ</button>
      </div>
    </div>
  </section>
  <section v-else class="client-page panel">Đang tải chi tiết sách...</section>
</template>
