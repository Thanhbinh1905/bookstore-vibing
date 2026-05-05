import { defineStore } from "pinia";
import { api } from "../api/client";
import { normalizeCurrencyValue } from "../utils/formatters";
import { useCartStore } from "./cart";
import { useClientAuthStore } from "./clientAuth";

function normalizeOrder(order) {
  const id = order.id || order._id;
  return {
    id,
    orderCode: order.orderCode || id,
    userId: order.userID,
    customer: order.customerSnapshot || {},
    items: (order.items || order.orderBooks || []).map((item) => ({ ...item, price: normalizeCurrencyValue(item.price) })),
    totalMoney: normalizeCurrencyValue(order.totalMoney || 0),
    status: order.status || "Pending",
    paymentMethod: order.paymentMethod || "Cash on delivery",
    deliveryNote: order.deliveryNote || "",
    shippingAddress: order.shippingAddress || "",
    createdAt: order.createdAt || new Date().toISOString(),
    updatedAt: order.updatedAt || order.createdAt || new Date().toISOString(),
    timeline: order.timeline?.length
      ? order.timeline
      : [{ status: order.status || "Pending", createdAt: order.createdAt || new Date().toISOString(), note: "Order received" }],
  };
}

export const useClientOrdersStore = defineStore("clientOrders", {
  state: () => ({
    orders: [],
    activeOrder: null,
    status: "idle",
    error: "",
    poller: null,
  }),
  getters: {
    sortedOrders: (state) => [...state.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    getOrderById: (state) => (id) => state.orders.find((order) => order.id === id || order.orderCode === id),
  },
  actions: {
    async fetchOrders() {
      const auth = useClientAuthStore();
      if (!auth.isAuthenticated) return;
      this.status = "loading";
      this.error = "";
      try {
        const orders = await api.getMyOrders(auth.token);
        this.orders = orders.map(normalizeOrder);
        this.status = "ready";
      } catch (error) {
        this.error = error.message;
        this.status = "error";
      }
    },
    async fetchOrder(id) {
      const auth = useClientAuthStore();
      if (!auth.isAuthenticated) return null;
      try {
        const order = normalizeOrder(await api.getMyOrder(auth.token, id));
        this.activeOrder = order;
        const index = this.orders.findIndex((entry) => entry.id === order.id);
        if (index >= 0) this.orders[index] = order;
        else this.orders.unshift(order);
        return order;
      } catch (error) {
        this.error = error.message;
        throw error;
      }
    },
    startPolling(interval = 20000) {
      this.stopPolling();
      this.fetchOrders();
      this.poller = window.setInterval(() => this.fetchOrders(), interval);
    },
    stopPolling() {
      if (this.poller) {
        window.clearInterval(this.poller);
        this.poller = null;
      }
    },
    async checkout({ paymentMethod, deliveryNote }) {
      const cart = useCartStore();
      const auth = useClientAuthStore();
      if (!auth.isAuthenticated) {
        throw new Error("Vui lòng đăng nhập trước khi đặt hàng.");
      }
      if (!cart.items.length) {
        throw new Error("Giỏ hàng của bạn đang trống.");
      }

      this.status = "submitting";
      this.error = "";

      try {
        const result = await api.submitOrder({
          token: auth.token,
          totalMoney: cart.total,
          orderBooks: cart.items.map((item) => ({ ...item, bookID: item.id })),
          paymentMethod,
          deliveryNote,
          shippingAddress: auth.profile.address,
        });
        const order = normalizeOrder(result.order);
        this.orders.unshift(order);
        cart.clear();
        this.status = "ready";
        return order;
      } catch (error) {
        this.error = error.message;
        this.status = "error";
        throw error;
      }
    },
  },
});
