<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import ClientBookCard from "../../components/client/ClientBookCard.vue";
import { useBooksStore } from "../../stores/books";

const booksStore = useBooksStore();
const route = useRoute();
const router = useRouter();
const query = ref("");
const sort = ref("title");
const selectedCategory = ref(route.params.slug || "all");

onMounted(() => {
  if (!booksStore.books.length) booksStore.fetchBooks();
  if (!booksStore.categories.length) booksStore.fetchCategories();
});

watch(
  () => route.params.slug,
  (slug) => {
    selectedCategory.value = slug || "all";
  }
);

const activeCategory = computed(() =>
  booksStore.visibleCategories.find((category) => category.slug === selectedCategory.value)
);

const books = computed(() => {
  const text = query.value.trim().toLowerCase();
  const filtered = booksStore.books.filter((book) => {
    const matchesSearch = text
      ? `${book.title} ${book.author} ${book.publisher} ${book.category} ${book.tags.join(" ")}`.toLowerCase().includes(text)
      : true;
    const matchesCategory = selectedCategory.value === "all" || book.categorySlug === selectedCategory.value;
    return matchesSearch && matchesCategory;
  });
  return [...filtered].sort((a, b) => {
    if (sort.value === "price") return a.price - b.price;
    if (sort.value === "newest") return String(b.publishDate).localeCompare(String(a.publishDate));
    return a.title.localeCompare(b.title);
  });
});

function selectCategory(slug) {
  selectedCategory.value = slug;
  router.replace(slug === "all" ? { name: "client-books" } : { name: "client-category", params: { slug } });
}
</script>

<template>
  <section class="client-page">
    <div class="client-hero">
      <div>
        <p class="eyebrow">Nhà sách trực tuyến</p>
        <h1>{{ activeCategory ? activeCategory.name : 'Khám phá sách hay cho công việc và cuộc sống.' }}</h1>
        <p>{{ activeCategory ? activeCategory.description : 'Tìm sách theo chủ đề, tác giả hoặc nhu cầu đọc của bạn. Mỗi đầu sách được chọn để hỗ trợ học tập, làm việc và phát triển bản thân.' }}</p>
      </div>
      <div class="hero-stat-card">
        <strong>{{ books.length }}</strong>
        <span>{{ selectedCategory === 'all' ? 'đầu sách đang bán' : 'sách trong danh mục' }}</span>
      </div>
    </div>

    <div v-if="booksStore.visibleCategories.length" class="category-strip" aria-label="Danh mục sách">
      <button
        class="category-filter-button"
        :class="{ active: selectedCategory === 'all' }"
        type="button"
        @click="selectCategory('all')"
      >
        Tất cả
      </button>
      <button
        v-for="category in booksStore.visibleCategories"
        :key="category.id"
        class="category-filter-button"
        :class="{ active: selectedCategory === category.slug }"
        type="button"
        @click="selectCategory(category.slug)"
      >
        {{ category.name }}
      </button>
    </div>

    <div class="catalog-toolbar">
      <input v-model="query" class="input" type="search" placeholder="Tìm theo tên sách, tác giả, nhà xuất bản hoặc chủ đề..." />
      <select v-model="sort" class="input">
        <option value="title">Sắp xếp theo tên</option>
        <option value="price">Sắp xếp theo giá</option>
        <option value="newest">Ngày xuất bản mới nhất</option>
      </select>
    </div>

    <div v-if="booksStore.status === 'loading'" class="panel">Đang tải danh mục...</div>
    <div v-else-if="booksStore.error" class="panel danger-text">{{ booksStore.error }}</div>
    <div v-else-if="books.length" class="client-book-grid">
      <ClientBookCard v-for="book in books" :key="book.id" :book="book" />
    </div>
    <div v-else class="panel">Không tìm thấy sách phù hợp với bộ lọc hiện tại.</div>
  </section>
</template>
