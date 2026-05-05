import { defineStore } from "pinia";
import { api } from "../api/client";
import { normalizeCurrencyValue } from "../utils/formatters";

function normalizeBook(book) {
  const primaryCategory = book.primaryCategoryId && typeof book.primaryCategoryId === "object" ? book.primaryCategoryId : null;
  const categoryIds = Array.isArray(book.categoryIds) ? book.categoryIds : [];

  return {
    id: book._id,
    title: book.title,
    author: book.author,
    price: normalizeCurrencyValue(book.price),
    imgSrc: book.image_src,
    bookDetailSrc: book.book_detail_src,
    isbn13: book.isbn_13,
    publisher: book.publisher,
    publishDate: book.publish_date,
    pages: book.pages,
    description: book.description || "",
    sku: book.sku || book.isbn_13,
    category: primaryCategory?.name || book.category || "Technical",
    categorySlug: primaryCategory?.slug || "",
    primaryCategoryId: primaryCategory?._id || book.primaryCategoryId || "",
    categories: categoryIds.map((category) => ({
      id: typeof category === "object" ? category._id : category,
      name: typeof category === "object" ? category.name : "",
      slug: typeof category === "object" ? category.slug : "",
    })),
    tags: Array.isArray(book.tags) ? book.tags : [],
    attributes: book.attributes || {},
    stock: Number(book.stock ?? 10),
    lowStockThreshold: Number(book.lowStockThreshold ?? 5),
    cost: normalizeCurrencyValue(book.cost || 0),
    active: book.active !== false,
  };
}

function normalizeCategory(category) {
  return {
    id: category._id,
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    parentId: category.parentId || "",
    level: Number(category.level || 0),
    sortOrder: Number(category.sortOrder || 0),
    isActive: category.isActive !== false,
    isPublic: category.isPublic !== false,
  };
}

export const useBooksStore = defineStore("books", {
  state: () => ({
    books: [],
    categories: [],
    activeBook: null,
    status: "idle",
    error: "",
  }),
  getters: {
    featuredBooks: (state) => state.books.slice(0, 4),
    visibleCategories: (state) => state.categories.filter((category) => category.isActive && category.isPublic),
  },
  actions: {
    async fetchCategories() {
      try {
        const categories = await api.getCategories();
        this.categories = categories.map(normalizeCategory);
      } catch (error) {
        this.error = error.message;
      }
    },
    async fetchBooks() {
      this.status = "loading";
      this.error = "";
      try {
        const books = await api.getBooks();
        this.books = books.map(normalizeBook);
        this.status = "ready";
      } catch (error) {
        this.error = error.message;
        this.status = "error";
      }
    },
    async fetchBook(id) {
      this.status = "loading";
      this.error = "";
      try {
        const book = await api.getBook(id);
        this.activeBook = normalizeBook(book);
        this.status = "ready";
      } catch (error) {
        this.error = error.message;
        this.status = "error";
      }
    },
  },
});
