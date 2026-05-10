<script setup>
import { orderStatuses, statusLabel, formatDateTime } from "../../utils/formatters";

const props = defineProps({
  order: { type: Object, required: true },
});

function eventFor(status) {
  return props.order.timeline?.find((event) => event.status === status);
}

function visibleStatuses() {
  return props.order.status === "Cancelled"
    ? ["Pending", "Confirmed", "Shipping", "Completed", "Cancelled"].filter((status) => status === "Cancelled" || Boolean(eventFor(status)))
    : orderStatuses.filter((status) => status !== "Cancelled");
}

function isReached(status) {
  if (props.order.status === "Cancelled") return status === "Cancelled" || Boolean(eventFor(status));
  const currentIndex = orderStatuses.indexOf(props.order.status);
  const targetIndex = orderStatuses.indexOf(status);
  return targetIndex >= 0 && targetIndex <= currentIndex;
}

function stepMeta(status) {
  const event = eventFor(status);
  if (event) return formatDateTime(event.createdAt || event.at);
  return isReached(status) ? "Đã ghi nhận trong hệ thống" : "Đang chờ cập nhật";
}
</script>

<template>
  <ol class="order-stepper" aria-label="Tiến trình đơn hàng">
    <li v-for="status in visibleStatuses()" :key="status" :class="['order-step', isReached(status) && 'is-reached', order.status === status && 'is-current']">
      <span class="step-dot" aria-hidden="true"></span>
      <div class="order-step-content">
        <div class="order-step-heading">
          <strong>{{ statusLabel(status) }}</strong>
          <span v-if="order.status === status" class="order-step-badge">Hiện tại</span>
        </div>
        <small class="order-step-meta">{{ stepMeta(status) }}</small>
      </div>
    </li>
  </ol>
</template>
