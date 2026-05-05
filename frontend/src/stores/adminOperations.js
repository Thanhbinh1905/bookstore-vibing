import { defineStore } from "pinia";
import { api } from "../api/client";
import { csvEscape, formatCurrency, isSuspiciousCurrencyValue, normalizeCurrencyValue } from "../utils/formatters";
import { useAdminAuthStore } from "./adminAuth";
import { useBooksStore } from "./books";

const suppliersKey = "qbAdminSuppliers";
const importsKey = "qbAdminImports";

function readJson(key, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(key) || "null") || fallback;
  } catch (_error) {
    return fallback;
  }
}

function persist(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function normalizeOrder(order) {
  const id = order.id || order._id;
  const user = order.userID || {};
  const customer = order.customerSnapshot || {};
  const rawItems = order.items || order.orderBooks || [];
  const moneyScaleWarning = isSuspiciousCurrencyValue(order.totalMoney) || rawItems.some((item) => isSuspiciousCurrencyValue(item.price));
  return {
    id,
    orderCode: order.orderCode || id,
    customerName: customer.name || user.name || "Khách hàng",
    customerEmail: customer.email || user.email || "unknown@qb-bookstore.local",
    customerPhone: customer.phone || user.phone || "",
    items: rawItems.map((item) => ({ ...item, price: normalizeCurrencyValue(item.price) })),
    totalMoney: normalizeCurrencyValue(order.totalMoney || 0),
    moneyScaleWarning,
    status: order.status || "Pending",
    payment: order.paymentMethod || "Cash on delivery",
    deliveryNote: order.deliveryNote || "",
    shippingAddress: order.shippingAddress || customer.address || "",
    createdAt: order.createdAt || new Date().toISOString(),
    updatedAt: order.updatedAt || order.createdAt || new Date().toISOString(),
    timeline: order.timeline || [],
  };
}

function normalizeCategory(category) {
  return {
    id: category.id || category._id,
    name: category.name,
    slug: category.slug,
    description: category.description || "",
    sortOrder: Number(category.sortOrder || 0),
    isActive: category.isActive !== false,
    isPublic: category.isPublic !== false,
  };
}

function normalizeStaff(staff) {
  return {
    id: staff.id || staff._id,
    name: staff.name,
    email: staff.email,
    role: staff.role || "Staff",
    permissions: staff.permissions || [],
  };
}

export const useAdminOperationsStore = defineStore("adminOperations", {
  state: () => ({
    orders: [],
    products: [],
    categories: [],
    staff: [],
    suppliers: readJson(suppliersKey, [
      { id: "SUP-001", name: "Nhà phân phối Open Library", contact: "ops@openlibrary.example", leadTime: 7 },
      { id: "SUP-002", name: "Tech Press Wholesale", contact: "supply@techpress.example", leadTime: 12 },
    ]),
    imports: readJson(importsKey, []),
    auditLogs: [],
    status: "idle",
    error: "",
  }),
  getters: {
    lowStockProducts: (state) => state.products.filter((product) => Number(product.stock) <= Number(product.lowStockThreshold)),
    notifications: (state) => [
      ...state.orders.filter((order) => order.status === "Pending").map((order) => ({
        id: `order-${order.id}`,
        type: "Đơn mới",
        title: order.orderCode,
        message: `${order.customerName} vừa đặt đơn hàng trị giá ${formatCurrency(order.totalMoney)}.`,
        priority: "high",
        actionLabel: "Xem đơn hàng",
        actionTo: `/admin/orders/${order.id}`,
      })),
      ...state.products.filter((product) => Number(product.stock) <= Number(product.lowStockThreshold)).map((product) => ({
        id: `stock-${product.id}`,
        type: "Sắp hết hàng",
        title: product.title,
        message: `Còn ${product.stock} cuốn. Cần nhập thêm hàng.`,
        priority: "medium",
        actionLabel: "Mở sản phẩm",
        actionTo: "/admin/products",
      })),
    ],
    revenue: (state) => {
      const completed = state.orders.filter((order) => order.status === "Completed");
      const total = completed.reduce((sum, order) => sum + order.totalMoney, 0);
      const now = new Date();
      const today = completed.filter((order) => new Date(order.createdAt).toDateString() === now.toDateString()).reduce((sum, order) => sum + order.totalMoney, 0);
      const week = completed.filter((order) => now - new Date(order.createdAt) <= 7 * 24 * 60 * 60 * 1000).reduce((sum, order) => sum + order.totalMoney, 0);
      const month = completed.filter((order) => now - new Date(order.createdAt) <= 30 * 24 * 60 * 60 * 1000).reduce((sum, order) => sum + order.totalMoney, 0);
      return { daily: today, weekly: week, monthly: month, total };
    },
    topProducts: (state) => {
      const totals = new Map();
      for (const order of state.orders) {
        for (const item of order.items) {
          totals.set(item.title, (totals.get(item.title) || 0) + Number(item.orderQuantity || 0));
        }
      }
      return [...totals.entries()].map(([title, quantity]) => ({ title, quantity })).sort((a, b) => b.quantity - a.quantity).slice(0, 5);
    },
    customers: (state) => {
      const customers = new Map();
      for (const order of state.orders) {
        const current = customers.get(order.customerEmail) || {
          id: order.customerEmail,
          name: order.customerName,
          email: order.customerEmail,
          orders: 0,
          spent: 0,
          segment: "Mới",
        };
        current.orders += 1;
        current.spent += order.totalMoney;
        current.segment = current.spent > 5000000 ? "VIP" : current.orders > 1 ? "Quay lại" : "Mới";
        customers.set(order.customerEmail, current);
      }
      return [...customers.values()];
    },
  },
  actions: {
    persistCatalog() {
      persist(suppliersKey, this.suppliers);
      persist(importsKey, this.imports);
    },
    async load() {
      this.status = "loading";
      this.error = "";
      const booksStore = useBooksStore();
      try {
        await Promise.all([booksStore.fetchBooks(), booksStore.fetchCategories(), this.loadOrders(), this.loadAuditLogs(), this.loadStaff()]);
        this.products = booksStore.books;
        this.categories = booksStore.categories;
        this.persistCatalog();
        this.status = "ready";
      } catch (error) {
        this.error = error.message;
        this.status = "error";
      }
    },
    async loadOrders() {
      const auth = useAdminAuthStore();
      if (!auth.token) return;
      const orders = await api.getAdminOrders(auth.token);
      this.orders = orders.map(normalizeOrder);
    },
    async loadAuditLogs() {
      const auth = useAdminAuthStore();
      if (!auth.token || !auth.hasPermission("audit_logs.view")) return;
      try {
        this.auditLogs = await api.getAuditLogs(auth.token);
      } catch (_error) {
        this.auditLogs = [];
      }
    },
    async loadStaff() {
      const auth = useAdminAuthStore();
      if (!auth.token || auth.role !== "Owner") return;
      try {
        const staff = await api.getStaff(auth.token);
        this.staff = staff.map(normalizeStaff);
      } catch (_error) {
        this.staff = [];
      }
    },
    async saveStaff(staff) {
      const auth = useAdminAuthStore();
      const payload = {
        name: staff.name,
        email: staff.email,
        role: staff.role || "Staff",
        ...(staff.password ? { password: staff.password } : {}),
      };
      if (staff.id) {
        await api.updateStaff(auth.token, staff.id, payload);
      } else {
        await api.createStaff(auth.token, payload);
      }
      await this.loadStaff();
      await this.loadAuditLogs();
    },
    async resetStaffPassword(id, password) {
      const auth = useAdminAuthStore();
      await api.resetStaffPassword(auth.token, id, password);
      await this.loadAuditLogs();
    },
    async deleteStaff(id) {
      const auth = useAdminAuthStore();
      await api.deleteStaff(auth.token, id);
      await this.loadStaff();
      await this.loadAuditLogs();
    },
    async updateOrderStatus(id, status) {
      const auth = useAdminAuthStore();
      const order = normalizeOrder(await api.updateAdminOrderStatus(auth.token, id, status, "Cập nhật từ bảng quản trị"));
      const index = this.orders.findIndex((entry) => entry.id === id);
      if (index >= 0) this.orders[index] = order;
      else this.orders.unshift(order);
      await this.loadAuditLogs();
    },
    async saveProduct(product) {
      const auth = useAdminAuthStore();
      const primaryCategory = this.categories.find((category) => category.id === product.primaryCategoryId);
      const payload = {
        ...product,
        category: primaryCategory?.name || product.category,
        categoryIds: product.primaryCategoryId ? [product.primaryCategoryId] : product.categoryIds || [],
        primaryCategoryId: product.primaryCategoryId || null,
        tags: Array.isArray(product.tags) ? product.tags : String(product.tagsText || "").split(",").map((tag) => tag.trim()).filter(Boolean),
        image_src: product.imgSrc || product.image_src || "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
        book_detail_src: product.bookDetailSrc || product.book_detail_src || "",
        isbn_13: product.isbn13 || product.isbn_13 || product.sku,
        publish_date: product.publishDate || product.publish_date || new Date().toISOString().slice(0, 10),
        lowStockThreshold: Number(product.lowStockThreshold || 5),
      };
      if (product.id && !String(product.id).startsWith("local-")) {
        await api.updateProduct(auth.token, product.id, payload);
      } else {
        await api.createProduct(auth.token, payload);
      }
      const booksStore = useBooksStore();
      await booksStore.fetchBooks();
      this.products = booksStore.books;
      await this.loadAuditLogs();
    },
    async loadCategories() {
      const auth = useAdminAuthStore();
      const categories = auth.token ? await api.getAdminCategories(auth.token) : await api.getCategories();
      this.categories = categories.map(normalizeCategory);
    },
    async saveCategory(category) {
      const auth = useAdminAuthStore();
      const payload = {
        ...category,
        slug: category.slug || category.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      };
      if (category.id) {
        await api.updateCategory(auth.token, category.id, payload);
      } else {
        await api.createCategory(auth.token, payload);
      }
      await this.loadCategories();
    },
    async deleteCategory(id) {
      const auth = useAdminAuthStore();
      await api.deleteCategory(auth.token, id);
      await this.loadCategories();
    },
    async bulkSetActive(ids, active) {
      for (const id of ids) {
        const product = this.products.find((entry) => entry.id === id);
        if (product) await this.saveProduct({ ...product, active });
      }
    },
    addSupplier(supplier) {
      this.suppliers.unshift({ ...supplier, id: `SUP-${String(Date.now()).slice(-5)}` });
      this.persistCatalog();
    },
    importGoods({ supplierId, productId, quantity, cost }) {
      const product = this.products.find((entry) => entry.id === productId);
      const supplier = this.suppliers.find((entry) => entry.id === supplierId);
      if (!product || !supplier) return;
      product.stock += Number(quantity);
      product.cost = Number(cost);
      this.imports.unshift({
        id: `IMP-${Date.now()}`,
        supplierName: supplier.name,
        productTitle: product.title,
        quantity: Number(quantity),
        cost: Number(cost),
        createdAt: new Date().toISOString(),
      });
      this.saveProduct(product);
      this.persistCatalog();
    },
    exportFinanceCsv() {
      const lines = [["Mã đơn hàng", "Khách hàng", "Trạng thái", "Tổng tiền", "Ngày tạo"].map(csvEscape).join(",")];
      for (const order of this.orders) {
        lines.push([order.orderCode, order.customerEmail, order.status, order.totalMoney, order.createdAt].map(csvEscape).join(","));
      }
      return `\ufeff${lines.join("\n")}`;
    },
  },
});
