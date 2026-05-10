<script setup>
import { RouterLink } from "vue-router";
import { useCartStore } from "../../stores/cart";
import { formatCurrency } from "../../utils/formatters";

defineProps({ book: { type: Object, required: true } });

const cart = useCartStore();
</script>

<template>
  <article class="client-book-card">
    <RouterLink :to="`/client/books/${book.id}`" class="book-cover-link">
      <img :src="book.imgSrc" :alt="book.title" />
      <span v-if="book.tags?.includes('best-seller')" class="product-badge">Bán chạy</span>
    </RouterLink>
    <div class="book-card-content">
      <p class="book-category-label">{{ book.category || 'QB tuyển chọn' }}</p>
      <h3 class="book-card-title">{{ book.title }}</h3>
      <p class="book-author">{{ book.author }}</p>
    </div>
    <div v-if="book.tags?.length" class="tag-row">
      <span v-for="tag in book.tags.slice(0, 2)" :key="tag" class="tag-chip">{{ tag }}</span>
    </div>
    <div class="product-card-footer">
      <div class="product-card-meta">
        <strong>{{ formatCurrency(book.price) }}</strong>
        <small>{{ Number(book.stock || 0) > 0 ? 'Còn hàng' : 'Liên hệ' }}</small>
      </div>
      <button class="button primary-button product-card-action" type="button" @click="cart.addBook(book)">Thêm vào giỏ</button>
    </div>
  </article>
</template>
