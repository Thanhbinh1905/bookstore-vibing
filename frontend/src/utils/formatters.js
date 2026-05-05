export const orderStatuses = ["Pending", "Confirmed", "Shipping", "Completed", "Cancelled"];

export const statusLabels = {
  Pending: "Chờ xử lý",
  Confirmed: "Đã xác nhận",
  Shipping: "Đang giao",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};

const legacyMoneyThreshold = 10000;

export function normalizeCurrencyValue(value) {
  const amount = Number(value || 0);
  if (!Number.isFinite(amount)) return 0;
  if (amount > 0 && amount < legacyMoneyThreshold) {
    return Math.round(amount * 1000);
  }
  return Math.round(amount);
}

export function isSuspiciousCurrencyValue(value) {
  const amount = Number(value || 0);
  return amount > 0 && amount < legacyMoneyThreshold;
}

export function formatCurrency(value) {
  return `${new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 0,
  }).format(normalizeCurrencyValue(value))}₫`;
}

export function formatDateTime(value) {
  if (!value) return "Chưa có dữ liệu";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function statusLabel(status) {
  return statusLabels[status] || status || "Không rõ";
}

export function csvEscape(value) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}
