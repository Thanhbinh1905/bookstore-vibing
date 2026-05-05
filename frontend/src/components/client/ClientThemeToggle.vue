<script setup>
import { useThemeStore } from "../../stores/theme";

const theme = useThemeStore();
</script>

<template>
  <button class="client-theme-toggle" type="button" :aria-pressed="theme.isDark" @click="theme.toggle">
    <span>{{ theme.isDark ? "☾" : "☀" }}</span>
    <strong>{{ theme.isDark ? "Dark" : "Light" }}</strong>
  </button>
</template>
