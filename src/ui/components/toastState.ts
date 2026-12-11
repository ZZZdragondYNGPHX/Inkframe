import { readonly, ref } from 'vue';

export type ToastType = 'info' | 'success' | 'warning' | 'error';

export interface ToastOptions {
  message: string;
  type?: ToastType;
  /** Auto-dismiss duration in ms. Pass 0 for persistent toast. */
  duration?: number;
}

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
}

const MAX_VISIBLE_TOASTS = 5;
const DEFAULT_DURATION_MS = 3200;
const ERROR_DURATION_MS = 4500;

let nextToastId = 1;
const toasts = ref<ToastItem[]>([]);
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export const toastItemsRef = readonly(toasts);

export function dismissToast(id: number): void {
  const timer = timers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const index = toasts.value.findIndex((item) => item.id === id);
  if (index !== -1) {
    toasts.value.splice(index, 1);
  }
}

export function clearToasts(): void {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }
  timers.clear();
  toasts.value = [];
}

function showToast(options: ToastOptions | string, fallbackType: ToastType = 'info'): number {
  const normalized: ToastOptions =
    typeof options === 'string' ? { message: options, type: fallbackType } : options;
  const type = normalized.type ?? fallbackType;
  const duration =
    normalized.duration ?? (type === 'error' ? ERROR_DURATION_MS : DEFAULT_DURATION_MS);

  const id = nextToastId++;
  const item: ToastItem = {
    id,
    message: normalized.message,
    type,
    duration,
  };

  toasts.value.push(item);

  while (toasts.value.length > MAX_VISIBLE_TOASTS) {
    const oldest = toasts.value[0];
    if (!oldest) break;
    dismissToast(oldest.id);
  }

  if (duration > 0) {
    const timer = setTimeout(() => {
      dismissToast(id);
    }, duration);
    timers.set(id, timer);
  }

  return id;
}

export function useToast() {
  return {
    toasts: toastItemsRef,
    show: (options: ToastOptions | string) => showToast(options, 'info'),
    info: (message: string, duration?: number) => showToast({ message, type: 'info', duration }),
    success: (message: string, duration?: number) =>
      showToast({ message, type: 'success', duration }),
    warning: (message: string, duration?: number) =>
      showToast({ message, type: 'warning', duration }),
    error: (message: string, duration?: number) => showToast({ message, type: 'error', duration }),
    dismiss: dismissToast,
    clear: clearToasts,
  };
}
