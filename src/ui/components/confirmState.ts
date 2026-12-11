import { readonly, ref } from 'vue';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

export interface ActiveConfirmRequest {
  id: number;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  danger: boolean;
}

interface QueuedConfirm extends ActiveConfirmRequest {
  resolve: (accepted: boolean) => void;
}

let nextConfirmId = 1;
const queue: QueuedConfirm[] = [];
const currentConfirm = ref<ActiveConfirmRequest | null>(null);
let activeEntry: QueuedConfirm | null = null;

function advanceQueue(): void {
  if (activeEntry) return;
  const next = queue.shift() ?? null;
  activeEntry = next;
  currentConfirm.value = next
    ? {
        id: next.id,
        title: next.title,
        message: next.message,
        confirmText: next.confirmText,
        cancelText: next.cancelText,
        danger: next.danger,
      }
    : null;
}

export const activeConfirmRef = readonly(currentConfirm);

export function resolveActiveConfirm(accepted: boolean): void {
  const entry = activeEntry;
  if (!entry) return;
  activeEntry = null;
  currentConfirm.value = null;
  entry.resolve(accepted);
  advanceQueue();
}

export function resetConfirmState(): void {
  if (activeEntry) {
    const entry = activeEntry;
    activeEntry = null;
    currentConfirm.value = null;
    entry.resolve(false);
  }
  while (queue.length > 0) {
    const pending = queue.shift();
    pending?.resolve(false);
  }
}

export function useConfirm() {
  function confirm(input: ConfirmOptions | string): Promise<boolean> {
    const opts: ConfirmOptions =
      typeof input === 'string' ? { title: '确认操作', message: input } : input;

    return new Promise<boolean>((resolve) => {
      queue.push({
        id: nextConfirmId++,
        title: opts.title,
        message: opts.message,
        confirmText: opts.confirmText ?? (opts.danger ? '确认删除' : '确认'),
        cancelText: opts.cancelText ?? '取消',
        danger: Boolean(opts.danger),
        resolve,
      });
      advanceQueue();
    });
  }

  return { confirm };
}
