<script setup>
const props = defineProps({
  modelValue: { type: Number, required: true },
});

const emit = defineEmits(["update:modelValue"]);

function update(nextValue) {
  emit("update:modelValue", Math.max(1, Math.min(99, Number(nextValue) || 1)));
}
</script>

<template>
  <div class="quantity-stepper" aria-label="Quantity selector">
    <button type="button" @click="update(props.modelValue - 1)">−</button>
    <input :value="props.modelValue" inputmode="numeric" min="1" max="99" type="number" @input="update($event.target.value)" />
    <button type="button" @click="update(props.modelValue + 1)">+</button>
  </div>
</template>
