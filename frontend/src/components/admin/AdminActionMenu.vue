<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";

defineProps({
  label: { type: String, default: "Mở menu thao tác" },
});

const isOpen = ref(false);
const root = ref(null);
const trigger = ref(null);
const menuId = `admin-action-menu-${Math.random().toString(36).slice(2, 10)}`;

function focusFirstAction() {
  root.value
    ?.querySelector(".admin-action-menu-panel a, .admin-action-menu-panel button:not(:disabled)")
    ?.focus();
}

function open() {
  isOpen.value = true;
  nextTick(focusFirstAction);
}

function close(shouldFocusTrigger = false) {
  isOpen.value = false;

  if (shouldFocusTrigger) {
    nextTick(() => trigger.value?.focus());
  }
}

function toggle() {
  if (isOpen.value) {
    close();
    return;
  }

  open();
}

function handlePointerDown(event) {
  if (isOpen.value && root.value && !root.value.contains(event.target)) {
    close();
  }
}

function handleKeydown(event) {
  if (event.key === "Escape" && isOpen.value) {
    event.preventDefault();
    close(true);
  }
}

function handleFocusOut(event) {
  const nextFocused = event.relatedTarget;
  if (isOpen.value && root.value && nextFocused && !root.value.contains(nextFocused)) {
    close();
  }
}

function handlePanelKeydown(event) {
  if (!isOpen.value) return;

  if (event.key === "Tab") {
    const actions = [...(root.value?.querySelectorAll(".admin-action-menu-panel a, .admin-action-menu-panel button:not(:disabled)") || [])];
    if (!actions.length) return;

    const currentIndex = actions.indexOf(document.activeElement);
    const nextIndex = event.shiftKey
      ? (currentIndex <= 0 ? actions.length - 1 : currentIndex - 1)
      : (currentIndex === actions.length - 1 ? 0 : currentIndex + 1);

    event.preventDefault();
    actions[nextIndex]?.focus();
  }
}

onMounted(() => {
  document.addEventListener("pointerdown", handlePointerDown);
  document.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handlePointerDown);
  document.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div ref="root" class="profile-menu admin-action-menu" @focusout="handleFocusOut">
    <button
      ref="trigger"
      class="admin-action-trigger"
      type="button"
      :aria-controls="menuId"
      :aria-expanded="isOpen"
      :aria-label="label"
      aria-haspopup="true"
      @click="toggle"
    >
      <span aria-hidden="true">⋯</span>
    </button>

    <div v-if="isOpen" :id="menuId" class="profile-menu-panel admin-action-menu-panel" @keydown="handlePanelKeydown">
      <slot :close="close" />
    </div>
  </div>
</template>
