<script setup lang="ts">
import { computed, inject, ref } from 'vue';
import type { InjectionKey } from 'vue';
import { guardKeyboardEvent } from '../shadow';
import SvgIcon from './SvgIcon.vue';

const MODAL_ESCAPE_KEY = Symbol.for('inkframe:modal-escape') as InjectionKey<() => void>;

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    type?: 'text' | 'password' | 'number' | 'url' | 'search';
    label?: string;
    placeholder?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    readonly?: boolean;
    maxlength?: number;
    showCount?: boolean;
    min?: number;
    max?: number;
    step?: number | string;
    autocomplete?: string;
    id?: string;
    size?: 'sm' | 'md';
  }>(),
  {
    type: 'text',
    disabled: false,
    readonly: false,
    showCount: false,
    size: 'md',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  enter: [event: KeyboardEvent];
  escape: [event: KeyboardEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const modalEscape = inject(MODAL_ESCAPE_KEY, null);
const passwordVisible = ref(false);

const effectiveType = computed(() => {
  if (props.type === 'password') {
    return passwordVisible.value ? 'text' : 'password';
  }
  return props.type;
});

const stringValue = computed(() => String(props.modelValue ?? ''));

const countText = computed(() => {
  if (!props.showCount && props.maxlength === undefined) return '';
  if (props.maxlength !== undefined) {
    return `${stringValue.value.length}/${props.maxlength}`;
  }
  return String(stringValue.value.length);
});

function handleInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}

function handleKeydown(event: KeyboardEvent): void {
  guardKeyboardEvent(event, {
    onEnter: (e) => emit('enter', e),
    onEscape: (e) => {
      emit('escape', e);
      modalEscape?.();
    },
  });
}

function handleKeyPass(event: KeyboardEvent): void {
  guardKeyboardEvent(event);
}

function togglePasswordVisibility(): void {
  if (props.disabled) return;
  passwordVisible.value = !passwordVisible.value;
}
</script>

<template>
  <div class="ink-field">
    <label v-if="label" :for="id" class="ink-field-label">
      {{ label }}
    </label>

    <div
      class="ink-input-wrap"
      :class="[
        `ink-input-wrap--${size}`,
        {
          'ink-input-wrap--error': Boolean(error),
          'ink-input-wrap--disabled': disabled,
        },
      ]"
    >
      <span v-if="$slots.prefix" class="ink-input-affix">
        <slot name="prefix" />
      </span>

      <input
        :id="id"
        class="ink-input"
        :type="effectiveType"
        :value="stringValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :maxlength="maxlength"
        :min="min"
        :max="max"
        :step="step"
        :autocomplete="autocomplete"
        :aria-invalid="error ? 'true' : undefined"
        @input="handleInput"
        @keydown="handleKeydown"
        @keyup="handleKeyPass"
        @keypress="handleKeyPass"
        @focus="emit('focus', $event)"
        @blur="emit('blur', $event)"
      />

      <button
        v-if="type === 'password'"
        type="button"
        class="ink-input-toggle"
        :disabled="disabled"
        :aria-label="passwordVisible ? '隐藏密钥' : '显示密钥'"
        :title="passwordVisible ? '隐藏' : '显示'"
        @click="togglePasswordVisibility"
      >
        <SvgIcon :name="passwordVisible ? 'eye-off' : 'eye'" :size="15" />
      </button>

      <span v-if="$slots.suffix" class="ink-input-affix">
        <slot name="suffix" />
      </span>
    </div>

    <div v-if="error || hint || countText" class="ink-field-footer">
      <span v-if="error" class="ink-field-error">{{ error }}</span>
      <span v-else-if="hint" class="ink-field-hint">{{ hint }}</span>
      <span v-if="countText" class="ink-field-count">{{ countText }}</span>
    </div>
  </div>
</template>
