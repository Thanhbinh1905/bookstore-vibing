<script setup>
import { computed } from "vue";

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
  values: { type: Array, required: true },
  labels: { type: Array, default: () => [] },
  type: { type: String, default: "bar" },
  unit: { type: String, default: "" },
  formatValue: { type: Function, default: null },
});

const numericValues = computed(() => props.values.map((value) => Number(value || 0)));
const maxValue = computed(() => Math.max(...numericValues.value, 1));
const totalValue = computed(() => numericValues.value.reduce((sum, value) => sum + value, 0));
const normalizedValues = computed(() => numericValues.value.map((value) => Math.max(6, Math.round((value / maxValue.value) * 100))));
const linePoints = computed(() => {
  if (!numericValues.value.length) return "";
  if (numericValues.value.length === 1) return `50,${100 - normalizedValues.value[0]}`;
  return numericValues.value
    .map((value, index) => {
      const x = (index / (numericValues.value.length - 1)) * 100;
      const y = 100 - Math.round((value / maxValue.value) * 88) - 6;
      return `${x},${y}`;
    })
    .join(" ");
});
const statusClasses = ["warning", "info", "shipping", "success", "danger"];

function displayValue(value) {
  if (props.formatValue) return props.formatValue(value);
  return `${value}${props.unit}`;
}
</script>

<template>
  <article class="chart-card">
    <div class="section-heading compact">
      <h3>{{ title }}</h3>
      <p v-if="subtitle" class="muted-text">{{ subtitle }}</p>
    </div>

    <svg v-if="type === 'line'" class="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" :aria-label="title">
      <polyline :points="linePoints" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>

    <div v-else-if="type === 'distribution'" class="distribution-chart" :aria-label="title">
      <span
        v-for="(value, index) in numericValues"
        :key="labels[index] || index"
        :class="[`distribution-segment--${statusClasses[index] || 'neutral'}`]"
        :style="{ width: `${totalValue ? Math.max(6, (value / totalValue) * 100) : 100 / Math.max(numericValues.length, 1)}%` }"
        :title="`${labels[index] || 'Mục'}: ${displayValue(value)}`"
      ></span>
    </div>

    <div v-else class="bar-chart" :aria-label="`${title} chart`">
      <span
        v-for="(value, index) in numericValues"
        :key="index"
        :title="labels[index] ? `${labels[index]}: ${displayValue(value)}` : displayValue(value)"
        :style="{ height: `${normalizedValues[index]}%` }"
      ></span>
    </div>

    <div v-if="labels.length" class="chart-legend">
      <span v-for="(label, index) in labels" :key="label">
        <i :class="[`legend-dot--${statusClasses[index] || 'neutral'}`]"></i>
        {{ label }}: {{ displayValue(numericValues[index] || 0) }}
      </span>
    </div>

    <p v-if="!totalValue" class="chart-empty">Chưa có dữ liệu trong kỳ này.</p>
  </article>
</template>
