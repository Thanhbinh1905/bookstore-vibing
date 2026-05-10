<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  maxWidth: { type: String, default: "28rem" },
  closeOnBackdrop: { type: Boolean, default: true },
  closeOnEscape: { type: Boolean, default: true },
});

const emit = defineEmits(["close"]);

const panel = ref(null);
const titleId = `dialog-title-${Math.random().toString(36).slice(2, 10)}`;
let previousFocus = null;

function close() {
  emit("close");
}

function getFocusableElements() {
  return [
    ...(panel.value?.querySelectorAll(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    ) || []),
  ].filter((element) => !element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true");
}

function focusInitialElement() {
  const preferredTarget = panel.value?.querySelector("[data-autofocus]");
  const firstFocusable = getFocusableElements()[0];
  (preferredTarget || firstFocusable || panel.value)?.focus();
}

function handleKeydown(event) {
  if (event.key === "Escape" && props.closeOnEscape) {
    event.preventDefault();
    close();
    return;
  }

  if (event.key !== "Tab") return;

  const focusable = getFocusableElements();
  if (!focusable.length) {
    event.preventDefault();
    panel.value?.focus();
    return;
  }

  const currentIndex = focusable.indexOf(document.activeElement);
  const nextIndex = event.shiftKey
    ? (currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1)
    : (currentIndex === focusable.length - 1 ? 0 : currentIndex + 1);

  event.preventDefault();
  focusable[nextIndex]?.focus();
}

function handleBackdropClick(event) {
  if (props.closeOnBackdrop && event.target === event.currentTarget) {
    close();
  }
}

onMounted(() => {
  previousFocus = document.activeElement;
  document.addEventListener("keydown", handleKeydown);
  nextTick(focusInitialElement);
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handleKeydown);
  if (previousFocus && previousFocus.isConnected && typeof previousFocus.focus === "function") {
    previousFocus.focus();
  }
});
</script>

<template>
  <div class="dialog-backdrop" role="presentation" @click="handleBackdropClick">
    <section
      ref="panel"
      class="dialog-card"
      :style="{ '--dialog-max-width': maxWidth }"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      tabindex="-1"
    >
      <header class="dialog-header">
        <div class="dialog-header-copy">
          <h2 :id="titleId">{{ title }}</h2>
          <p v-if="description">{{ description }}</p>
        </div>
        <button class="dialog-close" type="button" aria-label="Đóng hộp thoại" @click="close">×</button>
      </header>
      <div class="dialog-body">
        <slot />
      </div>
    </section>
  </div>
</template>
