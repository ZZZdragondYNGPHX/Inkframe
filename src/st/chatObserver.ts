type ChatObserverListener = (chat: HTMLElement) => void;
const listeners = new Set<ChatObserverListener>();
let observer: MutationObserver | undefined;
let target: HTMLElement | undefined;
let frame: number | undefined;

function schedule(): void {
  if (frame !== undefined) return;
  frame = requestAnimationFrame(() => {
    frame = undefined;
    if (target) for (const listener of listeners) listener(target);
  });
}
const IGNORED_SELECTOR = '[data-inkframe-ignore], [data-inkframe-host], #inkframe-app-host';

function isIgnoredMutation(record: MutationRecord): boolean {
  const element = record.target instanceof Element ? record.target : record.target.parentElement;
  if (element?.closest(IGNORED_SELECTOR)) return true;
  if (record.type === 'attributes' && element?.classList.contains('ink-annotating')) {
    if (record.attributeName !== 'mesid' && record.attributeName !== 'swipeid') return true;
  }
  if (record.type === 'childList') {
    const added = record.addedNodes ? Array.from(record.addedNodes) : [];
    const removed = record.removedNodes ? Array.from(record.removedNodes) : [];
    const changed = [...added, ...removed];
    if (changed.length > 0 && changed.every(node => node instanceof Element && node.matches(IGNORED_SELECTOR))) {
      return true;
    }
  }
  return false;
}

export function observeChat(listener: ChatObserverListener): () => void {
  const chat = document.querySelector<HTMLElement>('#chat');
  if (!chat) throw new Error('酒馆 #chat 尚未挂载');
  if (target && target !== chat) { observer?.disconnect(); observer = undefined; }
  target = chat;
  listeners.add(listener);
  if (!observer) {
    observer = new MutationObserver(records => {
      const relevant = records.some(record => !isIgnoredMutation(record));
      if (relevant) schedule();
    });
    observer.observe(chat, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['mesid', 'swipeid'] });
  }
  schedule();
  return () => {
    listeners.delete(listener);
    if (!listeners.size) disconnectChatObserver();
  };
}
export function disconnectChatObserver(): void {
  observer?.disconnect();
  observer = undefined;
  target = undefined;
  if (frame !== undefined) cancelAnimationFrame(frame);
  frame = undefined;
  listeners.clear();
}
