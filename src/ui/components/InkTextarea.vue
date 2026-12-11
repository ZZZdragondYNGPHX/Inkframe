<script setup lang="ts">
import { computed, inject } from 'vue';
import type { InjectionKey } from 'vue';
import { guardKeyboardEvent } from '../shadow';

const MODAL_ESCAPE_KEY = Symbol.for('inkframe:modal-escape') as InjectionKey<() => void>;

const props = withDefaults(
  defineProps<{
    modelValue: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    readonly?: boolean;
    rows?: number;
    maxlength?: number;
    showCount?: boolean;
    monospace?: boolean;
    resize?: 'none' | 'vertical';
    id?: string;
  }>(),
  {
    disabled: false,
    readonly: false,
    rows: 4,
    showCount: false,
    monospace: false,
    resize: 'vertical',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  escape: [event: KeyboardEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const modalEscape = inject(MODAL_ESCAPE_KEY, null);

const countText = computed(() => {
  if (!props.showCount && props.maxlength === undefined) return '';
  const len = (props.modelValue ?? '').length;
  if (props.maxlength !== undefined) {
    return `${len}/${props.maxlength}`;
  }
  return String(len);
});

function handleInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement;
  emit('update:modelValue', target.value);
}

function handleKeydown(event: KeyboardEvent): void {
  guardKeyboardEvent(event, {
    onEscape: (e) => {
      emit('escape', e);
      modalEscape?.();
    },
  });
}

function handleKeyPass(event: KeyboardEvent): void {
  guardKeyboardEvent(event);
}
</script>

<template>
  <div class="ink-field">
    <label v-if="label" :for="id" class="ink-field-label">
      {{ label }}
    </label>

    <div
      class="ink-textarea-wrap"
      :class="{
        'ink-textarea-wrap--error': Boolean(error),
        'ink-textarea-wrap--disabled': disabled,
      }"
    >
      <textarea
        :id="id"
        class="ink-textarea"
        :class="[
          `ink-textarea--resize-${resize}`,
          { 'ink-textarea--mono': monospace },
        ]"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :rows="rows"
        :maxlength="maxlength"
        :aria-invalid="error ? 'true' : undefined"
        @input="handleInput"
        @keydown="handleKeydown"
        @keyup="handleKeyPass"
        @keypress="handleKeyPass"
        @focus="emit('focus', $event)"
        @blur="emit('blur', $event)"
      />
    </div>

    <div v-if="error || hint || countText" class="ink-field-footer">
      <span v-if="error" class="ink-field-error">{{ error }}</span>
      <span v-else-if="hint" class="ink-field-hint">{{ hint }}</span>
      <span v-if="countText" class="ink-field-count">{{ countText }}</span>
    </div>
  </div>
</template>
