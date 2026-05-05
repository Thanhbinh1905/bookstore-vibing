<script setup>
import { orderStatuses, statusLabel, formatDateTime } from "../../utils/formatters";

const props = defineProps({
  order: { type: Object, required: true },
});

function eventFor(status) {
  return props.order.timeline?.find((event) => event.status === status);
}

function isReached(status) {
  if (props.order.status === "Cancelled") return status === "Cancelled" || Boolean(eventFor(status));
  const currentIndex = orderStatuses.indexOf(props.order.status);
  const targetIndex = orderStatuses.indexOf(status);
  return targetIndex >= 0 && targetIndex <= currentIndex;
}
</script>

<template>
  <ol class="order-stepper" aria-label="Tiến trình đơn hàng">
    <li v-for="status in orderStatuses" :key="status" :class="['order-step', isReached(status) && 'is-reached', order.status === status && 'is-current']">
      <span class="step-dot" aria-hidden="true"></span>
      <div>
        <strong>{{ statusLabel(status) }}</strong>
        <small v-if="eventFor(status)">{{ formatDateTime(eventFor(status).createdAt || eventFor(status).at) }}</small>
      </div>
    </li>
  </ol>
</template>
