<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  note: { type: String, default: "" },
  delta: { type: String, default: "" },
  trend: { type: String, default: "neutral" },
  tone: { type: String, default: "default" },
});
</script>

<template>
  <article class="metric-card" :class="[`metric-card--${tone}`]">
    <div class="metric-card-header">
      <span>{{ label }}</span>
      <small v-if="delta" class="metric-delta" :class="[`metric-delta--${trend}`]">{{ delta }}</small>
    </div>
    <strong class="metric-value">{{ value }}</strong>
    <small class="metric-note">{{ note }}</small>
  </article>
</template>
