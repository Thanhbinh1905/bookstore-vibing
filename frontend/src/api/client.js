async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : payload.message;
    throw new Error(message || "Request failed");
  }

  return payload;
}

export async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const response = await fetch(path, {
    ...options,
    headers,
  });

  return parseResponse(response);
}

export const api = {
  getDemoAccounts: () => apiRequest("/demo/accounts"),
  getCategories: () => apiRequest("/categories"),
  getAdminCategories: (token) =>
    apiRequest("/categories/admin", {
      headers: { Authorization: `JWT ${token}` },
    }),
  createCategory: (token, category) =>
    apiRequest("/categories", {
      method: "POST",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(category),
    }),
  updateCategory: (token, id, category) =>
    apiRequest(`/categories/${id}`, {
      method: "PUT",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(category),
    }),
  deleteCategory: (token, id) =>
    apiRequest(`/categories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `JWT ${token}` },
    }),
  getBooks: () => apiRequest("/books"),
  getBook: (id) => apiRequest(`/books/book_details/${id}`),
  searchBooks: (query) => apiRequest(`/books/book_search_title/${encodeURIComponent(query)}`),
  signIn: (email, password) =>
    apiRequest("/user/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  signUp: (name, email, password) =>
    apiRequest("/user/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  getMyProfile: (token) =>
    apiRequest("/user/me", {
      headers: { Authorization: `JWT ${token}` },
    }),
  updateMyProfile: (token, profile) =>
    apiRequest("/user/me", {
      method: "PATCH",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(profile),
    }),
  changeMyPassword: (token, currentPassword, newPassword) =>
    apiRequest("/user/me/password", {
      method: "PATCH",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  adminSignIn: (email, password) =>
    apiRequest("/admin/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  getStaff: (token) =>
    apiRequest("/admin/staff", {
      headers: { Authorization: `JWT ${token}` },
    }),
  createStaff: (token, staff) =>
    apiRequest("/admin/staff", {
      method: "POST",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(staff),
    }),
  updateStaff: (token, id, staff) =>
    apiRequest(`/admin/staff/${id}`, {
      method: "PATCH",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(staff),
    }),
  resetStaffPassword: (token, id, password) =>
    apiRequest(`/admin/staff/${id}/password`, {
      method: "PATCH",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify({ password }),
    }),
  deleteStaff: (token, id) =>
    apiRequest(`/admin/staff/${id}`, {
      method: "DELETE",
      headers: { Authorization: `JWT ${token}` },
    }),
  getAdminOrders: (token) =>
    apiRequest("/admin/orders", {
      headers: { Authorization: `JWT ${token}` },
    }),
  updateAdminOrderStatus: (token, id, status, note) =>
    apiRequest(`/admin/orders/${id}/status`, {
      method: "PATCH",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify({ status, note }),
    }),
  getAuditLogs: (token) =>
    apiRequest("/admin/audit-logs", {
      headers: { Authorization: `JWT ${token}` },
    }),
  createProduct: (token, book) =>
    apiRequest("/books", {
      method: "POST",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(book),
    }),
  updateProduct: (token, id, book) =>
    apiRequest(`/books/${id}`, {
      method: "PUT",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify(book),
    }),
  deleteProduct: (token, id) =>
    apiRequest(`/books/${id}`, {
      method: "DELETE",
      headers: { Authorization: `JWT ${token}` },
    }),
  getMyOrders: (token) =>
    apiRequest("/order/me", {
      headers: { Authorization: `JWT ${token}` },
    }),
  getMyOrder: (token, id) =>
    apiRequest(`/order/${id}`, {
      headers: { Authorization: `JWT ${token}` },
    }),
  submitOrder: ({ orderBooks, totalMoney, token, paymentMethod, deliveryNote, shippingAddress }) =>
    apiRequest("/order", {
      method: "POST",
      headers: { Authorization: `JWT ${token}` },
      body: JSON.stringify({ orderBooks, totalMoney, paymentMethod, deliveryNote, shippingAddress }),
    }),
};
