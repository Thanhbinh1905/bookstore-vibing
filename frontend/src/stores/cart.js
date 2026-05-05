import { defineStore } from "pinia";
import { normalizeCurrencyValue } from "../utils/formatters";

const storageKey = "qb-cart";

function readCart() {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey) || "[]");
  } catch (_error) {
    return [];
  }
}

export const useCartStore = defineStore("cart", {
  state: () => ({
    items: readCart(),
  }),
  getters: {
    count: (state) => state.items.reduce((total, item) => total + item.orderQuantity, 0),
    total: (state) =>
      state.items.reduce((total, item) => total + normalizeCurrencyValue(item.price) * item.orderQuantity, 0),
  },
  actions: {
    persist() {
      window.localStorage.setItem(storageKey, JSON.stringify(this.items));
    },
    addBook(book) {
      const existing = this.items.find((item) => item.id === book.id);
      if (existing) {
        existing.orderQuantity += 1;
      } else {
        this.items.push({
          id: book.id,
          imgSrc: book.imgSrc,
          title: book.title,
          author: book.author,
          price: normalizeCurrencyValue(book.price),
          orderQuantity: 1,
        });
      }
      this.persist();
    },
    updateQuantity(id, quantity) {
      const safeQuantity = Math.max(1, Math.min(99, Number(quantity) || 1));
      const item = this.items.find((entry) => entry.id === id);
      if (item) {
        item.orderQuantity = safeQuantity;
        this.persist();
      }
    },
    removeBook(id) {
      this.items = this.items.filter((item) => item.id !== id);
      this.persist();
    },
    clear() {
      this.items = [];
      this.persist();
    },
  },
});
