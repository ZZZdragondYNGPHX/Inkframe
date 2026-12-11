<script setup lang="ts">
export type InkButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'capsule';
export type InkButtonSize = 'sm' | 'md';

const props = withDefaults(
  defineProps<{
    variant?: InkButtonVariant;
    size?: InkButtonSize;
    loading?: boolean;
    disabled?: boolean;
    iconOnly?: boolean;
    type?: 'button' | 'submit' | 'reset';
    title?: string;
    ariaLabel?: string;
  }>(),
  {
    variant: 'secondary',
    size: 'md',
    loading: false,
    disabled: false,
    iconOnly: false,
    type: 'button',
  },
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

function handleClick(event: MouseEvent): void {
  if (props.disabled || props.loading) {
    event.preventDefault();
    return;
  }
  emit('click', event);
}
</script>

<template>
  <button
    :type="type"
    class="ink-btn"
    :class="[
      `ink-btn--${variant}`,
      `ink-btn--${size}`,
      {
        'ink-btn--icon': iconOnly,
        'ink-btn--loading': loading,
      },
    ]"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
    :aria-label="ariaLabel"
    :title="title"
    @click="handleClick"
  >
    <span v-if="loading" class="ink-spinner" aria-hidden="true" />
    <slot v-if="!loading || !iconOnly" />
  </button>
</template>
