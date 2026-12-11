<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    label?: string;
    description?: string;
    disabled?: boolean;
    id?: string;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  change: [value: boolean];
}>();

function toggle(): void {
  if (props.disabled) return;
  const next = !props.modelValue;
  emit('update:modelValue', next);
  emit('change', next);
}

function handleKeydown(event: KeyboardEvent): void {
  if (props.disabled) return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  }
}
</script>

<template>
  <div
    class="ink-switch"
    :class="{
      'ink-switch--disabled': disabled,
      'ink-switch--compact': !label && !description,
    }"
    @click="toggle"
  >
    <div v-if="label || description" class="ink-switch-text">
      <span v-if="label" class="ink-switch-label">{{ label }}</span>
      <span v-if="description" class="ink-switch-desc">{{ description }}</span>
    </div>

    <button
      :id="id"
      type="button"
      role="switch"
      class="ink-switch-control"
      :disabled="disabled"
      :aria-checked="modelValue ? 'true' : 'false'"
      :aria-label="!label ? '切换开关' : undefined"
      @click.stop="toggle"
      @keydown="handleKeydown"
    >
      <span
        class="ink-switch-track"
        :class="{ 'ink-switch-track--checked': modelValue }"
      >
        <span class="ink-switch-thumb" />
      </span>
    </button>
  </div>
</template>
