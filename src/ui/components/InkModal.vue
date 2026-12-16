<script lang="ts">
const openModalStack: symbol[] = [];

function pushOpenModal(id: symbol): void {
  const idx = openModalStack.indexOf(id);
  if (idx !== -1) openModalStack.splice(idx, 1);
  openModalStack.push(id);
}

function removeOpenModal(id: symbol): void {
  const idx = openModalStack.indexOf(id);
  if (idx !== -1) openModalStack.splice(idx, 1);
}

function isTopmostOpenModal(id: symbol): boolean {
  return openModalStack[openModalStack.length - 1] === id;
}
</script>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, provide, ref, watch } from 'vue';
import type { InjectionKey } from 'vue';
import { isImeComposing } from '../shadow';
import { activeConfirmRef } from './confirmState';
import SvgIcon from './SvgIcon.vue';

const MODAL_ESCAPE_KEY = Symbol.for('inkframe:modal-escape') as InjectionKey<() => void>;
const modalId = Symbol('ink-modal');

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    subtitle?: string;
    width?: 'sm' | 'md' | 'lg' | 'xl';
    closeOnBackdrop?: boolean;
    closeOnEsc?: boolean;
    showClose?: boolean;
  }>(),
  {
    width: 'md',
    closeOnBackdrop: true,
    closeOnEsc: true,
    showClose: true,
  },
);

const emit = defineEmits<{
  'update:open': [value: boolean];
  close: [];
}>();

const panelRef = ref<HTMLElement | null>(null);

function requestClose(): void {
  emit('update:open', false);
  emit('close');
}

function handleEscRequest(): void {
  if (!props.open || !props.closeOnEsc) return;
  // Let an active confirm dialog above this modal handle Escape first.
  if (activeConfirmRef.value) return;
  if (!isTopmostOpenModal(modalId)) return;
  requestClose();
}

provide(MODAL_ESCAPE_KEY, handleEscRequest);

function handleBackdropClick(event: MouseEvent): void {
  if (!props.closeOnBackdrop) return;
  if (event.target === event.currentTarget) {
    requestClose();
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (!props.open || event.key !== 'Escape' || isImeComposing(event) || activeConfirmRef.value) {
    return;
  }
  if (!isTopmostOpenModal(modalId)) return;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
  if (props.closeOnEsc) {
    requestClose();
  }
}

let detachKeyListener: (() => void) | null = null;

function attachKeyListener(): void {
  detachKeyListener?.();
  const rootNode = panelRef.value?.getRootNode();
  const target: EventTarget =
    rootNode instanceof ShadowRoot || rootNode instanceof Document
      ? rootNode
      : document;

  const listener = (rawEvent: Event) => handleKeydown(rawEvent as KeyboardEvent);
  target.addEventListener('keydown', listener);
  detachKeyListener = () => {
    target.removeEventListener('keydown', listener);
    detachKeyListener = null;
  };
}

let unmounted = false;

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      pushOpenModal(modalId);
      nextTick(() => {
        if (!props.open || unmounted) return;
        attachKeyListener();
        panelRef.value?.focus({ preventScroll: true });
      });
    } else {
      removeOpenModal(modalId);
      detachKeyListener?.();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  unmounted = true;
  removeOpenModal(modalId);
  detachKeyListener?.();
});
</script>

<template>
  <Transition name="ink-modal">
    <div
      v-if="open"
      class="ink-modal-backdrop"
      @click="handleBackdropClick"
    >
      <div
        ref="panelRef"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        tabindex="-1"
        class="ink-modal"
        :class="`ink-modal--${width}`"
        @keydown="handleKeydown"
      >
        <div class="ink-modal-handle" aria-hidden="true" />

        <div v-if="$slots.header || title || showClose" class="ink-modal-header">
          <slot name="header">
            <div class="ink-modal-heading">
              <h2 v-if="title" class="ink-modal-title">{{ title }}</h2>
              <p v-if="subtitle" class="ink-modal-subtitle">{{ subtitle }}</p>
            </div>
          </slot>

          <button
            v-if="showClose"
            type="button"
            class="ink-modal-close"
            aria-label="关闭弹窗"
            @click="requestClose"
          >
            <SvgIcon name="close" :size="17" />
          </button>
        </div>

        <div class="ink-modal-body">
          <slot />
        </div>

        <div v-if="$slots.footer" class="ink-modal-footer">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Transition>
</template>
