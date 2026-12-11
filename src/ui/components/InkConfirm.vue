<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { isImeComposing } from '../shadow';
import { activeConfirmRef, resolveActiveConfirm } from './confirmState';
import InkButton from './InkButton.vue';
import SvgIcon from './SvgIcon.vue';

const dialogRef = ref<HTMLElement | null>(null);

function handleBackdropClick(event: MouseEvent): void {
  if (event.target === event.currentTarget) {
    resolveActiveConfirm(false);
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (!activeConfirmRef.value) return;
  if (isImeComposing(event)) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    resolveActiveConfirm(false);
  }
}

let detachKeyListener: (() => void) | null = null;

function attachKeyListener(): void {
  detachKeyListener?.();
  const rootNode = dialogRef.value?.getRootNode();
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

watch(
  activeConfirmRef,
  (active) => {
    if (active) {
      nextTick(() => {
        attachKeyListener();
        dialogRef.value?.focus({ preventScroll: true });
      });
    } else {
      detachKeyListener?.();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  detachKeyListener?.();
});
</script>

<template>
  <Transition name="ink-modal">
    <div
      v-if="activeConfirmRef"
      class="ink-confirm-backdrop"
      @click="handleBackdropClick"
    >
      <div
        ref="dialogRef"
        role="alertdialog"
        aria-modal="true"
        :aria-label="activeConfirmRef.title"
        tabindex="-1"
        class="ink-confirm"
        @keydown="handleKeydown"
      >
        <div class="ink-confirm-header">
          <span
            class="ink-confirm-badge"
            :class="{ 'ink-confirm-badge--danger': activeConfirmRef.danger }"
          >
            <SvgIcon
              :name="activeConfirmRef.danger ? 'alert' : 'info'"
              :size="18"
            />
          </span>
          <h3 class="ink-confirm-title">{{ activeConfirmRef.title }}</h3>
        </div>

        <p class="ink-confirm-message">{{ activeConfirmRef.message }}</p>

        <div class="ink-confirm-actions">
          <InkButton variant="ghost" @click="resolveActiveConfirm(false)">
            {{ activeConfirmRef.cancelText }}
          </InkButton>
          <InkButton
            :variant="activeConfirmRef.danger ? 'danger' : 'primary'"
            @click="resolveActiveConfirm(true)"
          >
            {{ activeConfirmRef.confirmText }}
          </InkButton>
        </div>
      </div>
    </div>
  </Transition>
</template>
