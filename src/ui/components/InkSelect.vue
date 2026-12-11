<script lang="ts">
let selectUid = 1;

export interface InkSelectOption<T extends string | number = string> {
  value: T;
  label: string;
  subtitle?: string;
  thumbnail?: string;
  group?: string;
  disabled?: boolean;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { guardKeyboardEvent, isImeComposing } from '../shadow';
import SvgIcon from './SvgIcon.vue';

const props = withDefaults(
  defineProps<{
    modelValue: string | number | null | undefined;
    options: readonly InkSelectOption<string | number>[];
    placeholder?: string;
    emptyText?: string;
    label?: string;
    hint?: string;
    error?: string;
    disabled?: boolean;
    size?: 'sm' | 'md';
    id?: string;
  }>(),
  {
    placeholder: '请选择...',
    emptyText: '暂无可选项',
    disabled: false,
    size: 'md',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: string | number];
  change: [value: string | number];
}>();

const uid = `ink-select-${selectUid++}`;
const triggerId = computed(() => props.id ?? `${uid}-trigger`);
const listboxId = `${uid}-listbox`;

const containerRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);

const isOpen = ref(false);
const activeIndex = ref(-1);
const failedThumbs = reactive<Record<string, boolean>>({});

function showThumbnail(src: string | undefined): boolean {
  return Boolean(src && !failedThumbs[src]);
}

function markThumbFailed(src: string | undefined): void {
  if (src) failedThumbs[src] = true;
}

interface FlatRenderGroup {
  group: string | null;
  items: Array<{ option: InkSelectOption<string | number>; flatIndex: number }>;
}

const flatOptions = computed<InkSelectOption<string | number>[]>(() => {
  const ordered: InkSelectOption<string | number>[] = [];
  const groupBuckets = new Map<string | null, InkSelectOption<string | number>[]>();
  const groupOrder: Array<string | null> = [];

  for (const option of props.options) {
    const key = option.group ?? null;
    let bucket = groupBuckets.get(key);
    if (!bucket) {
      bucket = [];
      groupBuckets.set(key, bucket);
      groupOrder.push(key);
    }
    bucket.push(option);
  }

  for (const key of groupOrder) {
    const bucket = groupBuckets.get(key);
    if (bucket) ordered.push(...bucket);
  }
  return ordered;
});

const groupedRender = computed<FlatRenderGroup[]>(() => {
  const groups: FlatRenderGroup[] = [];
  let currentGroupKey: string | null | undefined = undefined;

  flatOptions.value.forEach((option, flatIndex) => {
    const key = option.group ?? null;
    if (key !== currentGroupKey || groups.length === 0) {
      currentGroupKey = key;
      groups.push({ group: key, items: [] });
    }
    const last = groups[groups.length - 1];
    last?.items.push({ option, flatIndex });
  });

  return groups;
});

const selectedOption = computed(
  () => flatOptions.value.find((opt) => opt.value === props.modelValue) ?? null,
);

function findFirstEnabledIndex(): number {
  return flatOptions.value.findIndex((opt) => !opt.disabled);
}

function findLastEnabledIndex(): number {
  for (let i = flatOptions.value.length - 1; i >= 0; i -= 1) {
    if (!flatOptions.value[i]?.disabled) return i;
  }
  return -1;
}

function findNextEnabledIndex(from: number, step: 1 | -1): number {
  const len = flatOptions.value.length;
  if (len === 0) return -1;
  let idx = from;
  for (let attempts = 0; attempts < len; attempts += 1) {
    idx = (idx + step + len) % len;
    if (!flatOptions.value[idx]?.disabled) return idx;
  }
  return -1;
}

function scrollActiveOptionIntoView(): void {
  nextTick(() => {
    const menu = menuRef.value;
    if (!menu || activeIndex.value < 0) return;
    const optEl = menu.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex.value}"]`,
    );
    if (optEl && typeof optEl.scrollIntoView === 'function') {
      optEl.scrollIntoView({ block: 'nearest' });
    }
  });
}

function openMenu(initialDirection?: 1 | -1): void {
  if (props.disabled) return;
  isOpen.value = true;
  const selectedIdx = flatOptions.value.findIndex(
    (opt) => opt.value === props.modelValue && !opt.disabled,
  );
  if (selectedIdx >= 0) {
    activeIndex.value = selectedIdx;
  } else if (initialDirection === -1) {
    activeIndex.value = findLastEnabledIndex();
  } else {
    activeIndex.value = findFirstEnabledIndex();
  }
  scrollActiveOptionIntoView();
}

function closeMenu(restoreFocus = false): void {
  if (!isOpen.value) return;
  isOpen.value = false;
  activeIndex.value = -1;
  if (restoreFocus) {
    triggerRef.value?.focus();
  }
}

function toggleMenu(): void {
  if (isOpen.value) {
    closeMenu();
  } else {
    openMenu();
  }
}

function selectOption(option: InkSelectOption<string | number>): void {
  if (option.disabled) return;
  emit('update:modelValue', option.value);
  emit('change', option.value);
  closeMenu(true);
}

function handleKeydown(event: KeyboardEvent): void {
  if (props.disabled) return;
  if (isImeComposing(event)) {
    event.stopPropagation();
    return;
  }

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      event.stopPropagation();
      if (!isOpen.value) {
        openMenu(1);
      } else {
        activeIndex.value = findNextEnabledIndex(activeIndex.value, 1);
        scrollActiveOptionIntoView();
      }
      break;
    case 'ArrowUp':
      event.preventDefault();
      event.stopPropagation();
      if (!isOpen.value) {
        openMenu(-1);
      } else {
        activeIndex.value = findNextEnabledIndex(
          activeIndex.value < 0 ? 0 : activeIndex.value,
          -1,
        );
        scrollActiveOptionIntoView();
      }
      break;
    case 'Home':
      if (isOpen.value) {
        event.preventDefault();
        event.stopPropagation();
        activeIndex.value = findFirstEnabledIndex();
        scrollActiveOptionIntoView();
      }
      break;
    case 'End':
      if (isOpen.value) {
        event.preventDefault();
        event.stopPropagation();
        activeIndex.value = findLastEnabledIndex();
        scrollActiveOptionIntoView();
      }
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      event.stopPropagation();
      if (!isOpen.value) {
        openMenu();
      } else if (activeIndex.value >= 0) {
        const current = flatOptions.value[activeIndex.value];
        if (current && !current.disabled) {
          selectOption(current);
        }
      }
      break;
    case 'Escape':
      if (isOpen.value) {
        event.preventDefault();
        event.stopPropagation();
        closeMenu(true);
      }
      break;
    case 'Tab':
      if (isOpen.value) {
        closeMenu(false);
      }
      break;
    default:
      guardKeyboardEvent(event);
      break;
  }
}

let detachOutsideListeners: (() => void) | null = null;

function handleOutsidePointerDown(event: Event): void {
  const container = containerRef.value;
  if (!container) return;
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.length > 0) {
    if (path.includes(container)) return;
  } else if (event.target instanceof Node && container.contains(event.target)) {
    return;
  }
  closeMenu(false);
}

function attachOutsideListeners(): void {
  detachOutsideListeners?.();
  const container = containerRef.value;
  const rootNode = container?.getRootNode();
  const targets = new Set<EventTarget>();
  if (rootNode && (rootNode instanceof ShadowRoot || rootNode instanceof Document)) {
    targets.add(rootNode);
  }
  if (typeof document !== 'undefined') {
    targets.add(document);
  }

  for (const target of targets) {
    target.addEventListener('pointerdown', handleOutsidePointerDown, true);
    target.addEventListener('mousedown', handleOutsidePointerDown, true);
  }

  detachOutsideListeners = () => {
    for (const target of targets) {
      target.removeEventListener('pointerdown', handleOutsidePointerDown, true);
      target.removeEventListener('mousedown', handleOutsidePointerDown, true);
    }
    detachOutsideListeners = null;
  };
}

watch(isOpen, (open) => {
  if (open) {
    attachOutsideListeners();
  } else {
    detachOutsideListeners?.();
  }
});

onBeforeUnmount(() => {
  detachOutsideListeners?.();
});
</script>

<template>
  <div class="ink-field">
    <label v-if="label" :for="triggerId" class="ink-field-label">
      {{ label }}
    </label>

    <div ref="containerRef" class="ink-select" @keydown="handleKeydown">
      <button
        :id="triggerId"
        ref="triggerRef"
        type="button"
        role="combobox"
        class="ink-select-trigger"
        :class="[
          `ink-select-trigger--${size}`,
          {
            'ink-select-trigger--open': isOpen,
            'ink-select-trigger--error': Boolean(error),
          },
        ]"
        :disabled="disabled"
        :aria-expanded="isOpen ? 'true' : 'false'"
        aria-haspopup="listbox"
        :aria-controls="listboxId"
        :aria-invalid="error ? 'true' : undefined"
        :aria-activedescendant="
          isOpen && activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined
        "
        @click="toggleMenu"
      >
        <img
          v-if="showThumbnail(selectedOption?.thumbnail)"
          class="ink-select-thumb"
          :src="selectedOption?.thumbnail"
          alt=""
          @error="markThumbFailed(selectedOption?.thumbnail)"
        />
        <span
          class="ink-select-value"
          :class="{ 'ink-select-placeholder': !selectedOption }"
        >
          {{ selectedOption ? selectedOption.label : placeholder }}
        </span>
        <SvgIcon name="chevron-down" :size="15" class="ink-select-chevron" />
      </button>

      <Transition name="ink-dropdown">
        <div
          v-if="isOpen"
          :id="listboxId"
          ref="menuRef"
          role="listbox"
          class="ink-select-menu"
        >
          <div v-if="flatOptions.length === 0" class="ink-select-empty">
            {{ emptyText }}
          </div>
          <template v-else>
            <template
              v-for="(section, sectionIdx) in groupedRender"
              :key="section.group ?? `ungrouped-${sectionIdx}`"
            >
              <div v-if="section.group" class="ink-select-group-label" role="presentation">
                {{ section.group }}
              </div>
              <button
                v-for="entry in section.items"
                :id="`${uid}-opt-${entry.flatIndex}`"
                :key="String(entry.option.value)"
                type="button"
                role="option"
                class="ink-select-option"
                :class="{
                  'ink-select-option--selected': entry.option.value === modelValue,
                  'ink-select-option--active': entry.flatIndex === activeIndex,
                  'ink-select-option--disabled': Boolean(entry.option.disabled),
                }"
                :data-option-index="entry.flatIndex"
                :disabled="entry.option.disabled"
                :aria-selected="entry.option.value === modelValue ? 'true' : 'false'"
                :aria-disabled="entry.option.disabled ? 'true' : undefined"
                @mouseenter="!entry.option.disabled && (activeIndex = entry.flatIndex)"
                @click="selectOption(entry.option)"
              >
                <img
                  v-if="showThumbnail(entry.option.thumbnail)"
                  class="ink-select-thumb"
                  :src="entry.option.thumbnail"
                  alt=""
                  loading="lazy"
                  @error="markThumbFailed(entry.option.thumbnail)"
                />
                <span class="ink-select-option-main">
                  <span class="ink-select-option-label">{{ entry.option.label }}</span>
                  <span v-if="entry.option.subtitle" class="ink-select-option-subtitle">
                    {{ entry.option.subtitle }}
                  </span>
                </span>
                <SvgIcon
                  v-if="entry.option.value === modelValue"
                  name="check"
                  :size="14"
                  class="ink-select-option-check"
                />
              </button>
            </template>
          </template>
        </div>
      </Transition>
    </div>

    <div v-if="error || hint" class="ink-field-footer">
      <span v-if="error" class="ink-field-error">{{ error }}</span>
      <span v-else-if="hint" class="ink-field-hint">{{ hint }}</span>
    </div>
  </div>
</template>
