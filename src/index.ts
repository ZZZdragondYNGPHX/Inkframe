import { createApp, watch } from 'vue';
import {
  annotationSession,
  clearPendingSelections,
  confirmAnnotationMode,
  exitAnnotationMode,
  refreshAnnotationMode,
  removePendingSelection,
  selectPendingSelection,
  setAnnotationProfile,
} from './annotation/mode';
import { isVisibleMessage } from './core/continuity';
import { createFloorHydrator } from './floor/hydrate';
import { closeLightbox, openLightbox } from './floor/lightboxState';
import { branchImpacts, createFloorActionHandlers, handleSwipeDeleted, hashMessageText, notifyFloorRefresh, onFloorRefresh,
  refreshBranchImpacts, runAutoSelectForMessage, type BatchPromptFailure } from './state/pipeline';
import { cancelAllRuntime, cancelRuntime, runtimeEntries } from './state/runtime';
import { activeChatIdRef, chatSettings, loadChatSettings, loadSettings, settings, settingsResetOnLoad } from './state/settings';
import { registerInkframeTagCleanBridge } from './state/tagCleanSync';
import { loadImageHistory, resetImageHistoryState } from './state/imageHistory';
import { resetAudioCacheState } from './state/audioCache';
import { cancelVoiceTasks, isVoiceScriptStale, playMessageVoice, rollbackVoiceBeforeSwipeDelete } from './state/voicePipeline';
import { observeChat } from './st/chatObserver';
import { getChatId, getStContext, tryGetStContext } from './st/context';
import { createGenerationGate, onStEvent, parseSwipeDeletedEvent, subscribeStEvents } from './st/events';
import { getMessageBucket, getSwipeId } from './st/storage';
import type { STContext, STMessage } from './st/types';
import App from './ui/App.vue';
import { resetConfirmState } from './ui/components/confirmState';
import { clearToasts, useToast } from './ui/components/toastState';
import { createShadowHost, ensureHostStyles, removeHostStyles, setThemeMode, startAutoThemeSync } from './ui/shadow';
import { closeBookReaderModal, closeComicViewerModal, closeIllustrationStudioModal, closeStoryboardModal,
  jumpToChatMessage, openComicViewerModal, openIllustrationStudioModal, openStoryboardModal } from './ui/studioState';
import { appCss, closeSettings, openSettings, toggleSettings } from './ui/uiState';
import { resetVoiceWorkbench, syncVoiceWorkbenchOnFloorChange, syncVoiceWorkbenchOnSwipeDeleted } from './ui/voiceWorkbenchState';

let cleanups: Array<() => void> | undefined;
let stopWaiting: (() => void) | undefined;
const toast = useToast();
const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

function messageId(value: unknown): number | undefined {
  const id = value && typeof value === 'object' ? (value as { messageId?: unknown }).messageId : value;
  return typeof id === 'number' && Number.isSafeInteger(id) && id >= 0 ? id : undefined;
}

function entryButton(id: string, label: string, action: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.id = id;
  button.type = 'button';
  button.className = 'ink-floor-btn';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-haspopup', 'dialog');
  button.style.cssText = 'flex-shrink:0;touch-action:manipulation;align-self:center';
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>';
  button.onclick = action;
  return button;
}

/** One extension instance owns all host subscriptions, mounts and observers. */
export function initInkframe(options: { context?: STContext; autoMount?: boolean } = {}): void {
  if (cleanups) return;
  stopWaiting?.();
  let context = options.context ?? getStContext();
  const owned: Array<() => void> = [];
  owned.push(resetVoiceWorkbench);
  cleanups = owned;
  try {
    loadSettings(context);
    owned.push(registerInkframeTagCleanBridge());
    void loadImageHistory().catch(() => {});
    ensureHostStyles();
    owned.push(() => removeHostStyles());
    setThemeMode(settings.theme);
    owned.push(startAutoThemeSync(), watch(() => settings.theme, mode => setThemeMode(mode)));

    if (options.autoMount !== false) {
      const host = createShadowHost({ id: 'inkframe-app-host', extraCss: [appCss] });
      document.body.append(host.host);
      const app = createApp(App, {
        annotationSession,
        onAnnotationSelect: selectPendingSelection,
        onAnnotationRemove: removePendingSelection,
        onAnnotationClear: clearPendingSelections,
        onAnnotationConfirm: () => void confirmAnnotationMode().catch(error => toast.error(errorMessage(error))),
        onAnnotationConfirmComic: () => void confirmAnnotationMode('comic').catch(error => toast.error(errorMessage(error))),
        onAnnotationCancel: exitAnnotationMode,
        onAnnotationSelectProfile: (id: string) => { setAnnotationProfile(id); },
      });
      owned.push(() => { app.unmount(); host.dispose(); host.host.remove(); });
      app.mount(host.mountTarget);

      const menu = document.querySelector('#extensionsMenu');
      if (menu && !document.getElementById('inkframe-ext-menu-item')) {
        const button = entryButton('inkframe-ext-menu-item', 'SceneWeave', () => openSettings());
        button.append(document.createTextNode('SceneWeave'));
        button.style.cssText += ';width:100%;justify-content:flex-start;gap:8px;padding:0 12px';
        menu.append(button);
        owned.push(() => { button.onclick = null; button.remove(); });
      }
      let ball: HTMLButtonElement | undefined;
      owned.push(watch(() => settings.showFloatingBall, visible => {
        if (!visible) { ball?.remove(); ball = undefined; return; }
        if (ball) return;
        ball = entryButton('inkframe-floating-ball', 'SceneWeave 设置', () => toggleSettings());
        ball.style.cssText += ';position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;border-radius:50%;background:var(--SmartThemeBlurTintColor,#1e2028);color:var(--SmartThemeBodyColor,#ece8e1)';
        document.body.append(ball);
      }, { immediate: true }));
      owned.push(() => { if (ball) { ball.onclick = null; ball.remove(); } });
    }

    const pendingFailedBatches: BatchPromptFailure[] = [];
    function restoreFailedBatch(failure: BatchPromptFailure): boolean {
      if (annotationSession.active || !failure.selections.length || getChatId(context) !== failure.chatId) return false;
      const message = context.chat?.[failure.messageId];
      if (!message || getSwipeId(message) !== failure.swipeId || message.mes !== failure.expectedMessageText) return false;
      const element = document.querySelector<HTMLElement>(`#chat .mes[mesid="${failure.messageId}"]`);
      if (!element?.querySelector('.mes_text')) return false;
      handlers.onEnterAnnotation(failure.messageId, element, {
        ...failure.sessionConfig, mode: failure.mode ?? failure.sessionConfig?.mode, initialSelections: failure.selections,
      });
      return annotationSession.active;
    }
    function drainPendingFailedBatches(): void {
      while (!annotationSession.active && pendingFailedBatches.length) {
        const next = pendingFailedBatches.shift()!;
        if (restoreFailedBatch(next)) return;
      }
    }
    const handlers = createFloorActionHandlers({
      onOpenLightbox: openLightbox,
      onBatchPromptFailed: failure => {
        const prefix = failure.mode === 'comic' ? '漫画拆镜失败' : '提示词生成失败';
        if (annotationSession.active && failure.selections.length) {
          toast.error(`${prefix}：${failure.errorMessage}（当前标注结束后将自动恢复未完成选区）`);
          pendingFailedBatches.push(failure);
          return;
        }
        toast.error(`${prefix}：${failure.errorMessage}`);
        restoreFailedBatch(failure);
      },
      onSelectExisting: (_id, annotationId) => { hydrator.scrollToAnnotation(annotationId); },
      onNotice: message => { toast.info(message); },
      onOpenIllustrationStudio: payload => openIllustrationStudioModal(payload),
      onOpenComicViewer: payload => openComicViewerModal(payload),
      onOpenStoryboard: payload => openStoryboardModal(payload),
      onOpenContinuity: () => openSettings('continuity'),
      onJumpToMessage: messageId => {
        closeSettings();
        if (!jumpToChatMessage(messageId)) {
          toast.info('当前页面未找到对应楼层');
        }
      },
    });
    owned.push(watch(() => annotationSession.active, active => {
      if (active || !pendingFailedBatches.length) return;
      // Wait for confirm/exit to finish. Chat changes and disposal can still invalidate queued batches.
      queueMicrotask(() => {
        drainPendingFailedBatches();
      });
    }, { flush: 'sync' }), () => { pendingFailedBatches.length = 0; });
    const hydrator = createFloorHydrator(handlers);
    const floors = new Map<number, HTMLElement>();
    function hydrateFloor(id?: number): void {
      const elements = new Map<number, HTMLElement>();
      for (const element of document.querySelectorAll<HTMLElement>('#chat .mes[mesid]')) {
        const raw = element.getAttribute('mesid')!;
        if (!/^\d+$/.test(raw)) continue;
        const currentId = Number(raw);
        if (context.chat?.[currentId]) elements.set(currentId, element);
        else element.querySelector('.ink-floor-actions')?.remove();
      }
      for (const [oldId, element] of floors) {
        if (elements.get(oldId) === element) continue;
        hydrator.disposeMessage(oldId);
        element.querySelector('.ink-floor-actions')?.remove();
        floors.delete(oldId);
      }
      for (const [currentId, element] of elements) {
        if (id !== undefined && id !== currentId) continue;
        hydrator.hydrateMessage(element, getChatId(context), currentId, context.chat![currentId]!);
        floors.set(currentId, element);
      }
      if (annotationSession.active && (id === undefined || annotationSession.messageId === id)) {
        refreshAnnotationMode();
      }
    }
    owned.push(() => {
      hydrator.disposeAll();
      for (const element of floors.values()) element.querySelector('.ink-floor-actions')?.remove();
      floors.clear();
    });
    owned.push(onFloorRefresh(hydrateFloor));
    owned.push(observeChat(() => hydrateFloor()));

    const gate = createGenerationGate();
    let generating = false, ended = false, suppressedInFlight = 0;
    let before: { message: STMessage; version: string } | undefined;
    let received: { id: number; message: STMessage; chatId: string; swipeId: string; text: string } | undefined;
    const version = (message: STMessage) => `${getSwipeId(message)}:${hashMessageText(message.mes)}`;
    const resetGeneration = () => {
      gate.reset();
      generating = false; ended = false; suppressedInFlight = 0; received = undefined; before = undefined;
    };
    const isStreamingError = () => {
      const sp = (tryGetStContext() ?? context).streamingProcessor;
      return Boolean(sp && (sp.isStopped || sp.abortController?.signal?.aborted));
    };
    const completeGeneration = () => {
      if (!generating || !ended || !received) return;
      if (isStreamingError()) { resetGeneration(); return; }
      const landed = received, message = context.chat?.[landed.id];
      if (!message || message !== landed.message || getChatId(context) !== landed.chatId || getSwipeId(message) !== landed.swipeId || message.mes !== landed.text) return;
      generating = false;
      received = undefined;
      const key = JSON.stringify([landed.chatId, landed.id, landed.swipeId, hashMessageText(landed.text)]);
      const allowed = gate.complete(key, { isUser: message.is_user, isSystem: message.is_system });
      if (!allowed) return;
      const bucket = getMessageBucket(message);
      if ((chatSettings.autoSelectOverride ?? settings.autoSelectOnAssistantMessage) &&
        bucket?.autoPlannedHash !== hashMessageText(message.mes)) {
        void runAutoSelectForMessage(landed.id, { source: 'auto' }).catch(error => toast.error(errorMessage(error)));
      }
      if (settings.ttsEnabled !== false && (chatSettings.autoTtsOverride ?? settings.ttsAutoPlayOnAssistantMessage) &&
        bucket?.voice && !isVoiceScriptStale(message, bucket.voice)) {
        void playMessageVoice(landed.id).catch(error => {
          if (!(error instanceof Error && error.name === 'AbortError')) toast.error(errorMessage(error));
        });
      }
    };
    function refreshMessage(value: unknown): void {
      hydrateFloor(messageId(value));
    }
    function cancelMessageRuntime(id?: number): void {
      const activeChatId = getChatId(context);
      for (const entry of [...runtimeEntries.values()]) {
        if (entry.target.chatId === activeChatId && (id === undefined || entry.target.messageId === id)) cancelRuntime(entry.target);
      }
    }
    function mutateMessage(value: unknown): void {
      const id = messageId(value);
      cancelVoiceTasks(getChatId(context), id);
      syncVoiceWorkbenchOnFloorChange(getChatId(context), id);
      cancelMessageRuntime(id);
      refreshBranchImpacts(context);
      if (id === undefined || annotationSession.messageId === id) exitAnnotationMode();
      notifyFloorRefresh(id);
    }
    owned.push(subscribeStEvents({
      CHAT_CHANGED: () => {
        resetConfirmState();
        pendingFailedBatches.length = 0;
        cancelVoiceTasks();
        resetVoiceWorkbench();
        resetAudioCacheState({ closeDb: false });
        exitAnnotationMode(); cancelAllRuntime();
        // ST getContext() returns a snapshot; chatMetadata is replaced on chat changes.
        context = tryGetStContext() ?? context;
        loadChatSettings(context); resetGeneration(); refreshBranchImpacts(context); hydrator.disposeAll(); notifyFloorRefresh();
      },
      MESSAGE_SWIPED: mutateMessage,
      MESSAGE_UPDATED: mutateMessage,
      MESSAGE_EDITED: mutateMessage,
      MESSAGE_RENDERED: refreshMessage,
      CHARACTER_MESSAGE_RENDERED: refreshMessage,
      USER_MESSAGE_RENDERED: refreshMessage,
      MESSAGE_DELETED: () => {
        pendingFailedBatches.length = 0;
        cancelVoiceTasks(getChatId(context));
        syncVoiceWorkbenchOnFloorChange(getChatId(context));
        resetAudioCacheState({ closeDb: false });
        // SillyTavern emits the new chat.length after deleting ANY message (including middle floors),
        // which shifts all subsequent indices; cancel all in-flight tasks for this chat & exit annotation mode.
        exitAnnotationMode();
        cancelAllRuntime(getChatId(context));
        refreshBranchImpacts(context);
        notifyFloorRefresh();
      },
      MESSAGE_SWIPE_DELETED: value => {
        const event = parseSwipeDeletedEvent(value);
        if (!event) return;
        const active = tryGetStContext() ?? context;
        const chatId = getChatId(active), message = active.chat?.[event.messageId];
        cancelVoiceTasks(chatId, event.messageId);
        if (message) rollbackVoiceBeforeSwipeDelete(message, event.swipeId);
        if (annotationSession.messageId === event.messageId) exitAnnotationMode();
        void handleSwipeDeleted(event).catch(error => toast.error(errorMessage(error)));
        if (isVisibleMessage(message)) syncVoiceWorkbenchOnSwipeDeleted(chatId, message, event.swipeId, event.newSwipeId);
        else syncVoiceWorkbenchOnFloorChange(chatId);
      },
      GENERATION_STARTED: (type, options, dryRun) => {
        const kind = typeof type === 'string' ? type : undefined;
        const flags = options as { quiet?: unknown; dryRun?: unknown; dry_run?: unknown } | null;
        const quiet = kind === 'quiet' || Boolean(flags?.quiet);
        const isDryRun = Boolean(dryRun || flags?.dryRun || flags?.dry_run);
        const suppressed = isDryRun || quiet || kind === 'dry-run' || kind === 'impersonate';
        // Parallel quiet / dry-run generations must never clobber an active main reply gate.
        if (suppressed) {
          if (!generating) gate.start({ type: kind, dryRun: isDryRun, quiet });
          else if (!ended) suppressedInFlight++;
          return;
        }
        gate.start({ type: kind, dryRun: false, quiet: false });
        generating = true; ended = false; suppressedInFlight = 0; received = undefined;
        const last = context.chat?.at(-1);
        before = last ? { message: last, version: version(last) } : undefined;
      },
      GENERATION_STOPPED: () => { gate.stop(); generating = false; suppressedInFlight = 0; received = undefined; },
      MESSAGE_RECEIVED: (value, type) => {
        if (type === 'quiet' || type === 'dry-run' || type === 'impersonate') return;
        if (isStreamingError()) { resetGeneration(); return; }
        const id = messageId(value), message = id === undefined ? undefined : context.chat?.[id];
        if (!generating || id === undefined || id !== (context.chat?.length ?? 0) - 1 || !message || message.is_user || message.is_system || !message.mes.trim() || type === 'first_message' || (before?.message === message && before.version === version(message))) return;
        received = { id, message, chatId: getChatId(context), swipeId: getSwipeId(message), text: message.mes };
        // ST versions differ: streaming may end the UI before MESSAGE_RECEIVED.
        // Both signals are required; neither rendering nor stream progress can pay.
        if (ended) queueMicrotask(completeGeneration);
      },
      // stopGeneration() hides the Stop button (ENDED) before emitting STOPPED.
      // Let that synchronous cancellation win before dispatching a paid request.
      GENERATION_ENDED: () => {
        if (!generating) return;
        const stream = (tryGetStContext() ?? context).streamingProcessor;
        if (suppressedInFlight > 0 && (!received || (stream && !stream.isFinished))) {
          suppressedInFlight--;
          return;
        }
        ended = true;
        if (received) queueMicrotask(completeGeneration);
      },
    }, context));
    owned.push(resetGeneration);
    refreshBranchImpacts(context);
    hydrateFloor();
    if (settingsResetOnLoad.value) {
      toast.warning('检测到不兼容的旧版配置，已重置为全新默认配置，请重新配置后保存');
    }
  } catch (error) {
    disposeInkframe();
    throw error;
  }
}

export function disposeInkframe(): void {
  stopWaiting?.();
  closeLightbox();
  activeChatIdRef.value = '';
  exitAnnotationMode();
  cancelAllRuntime();
  cancelVoiceTasks();
  resetAudioCacheState({ closeDb: true });
  resetImageHistoryState({ closeDb: true });
  for (const cleanup of cleanups?.splice(0).reverse() ?? []) cleanup();
  cleanups = undefined;
  closeSettings();
  closeIllustrationStudioModal();
  closeComicViewerModal();
  closeStoryboardModal();
  closeBookReaderModal();
  branchImpacts.clear();
  resetConfirmState();
  clearToasts();
}

function waitForHost(): void {
  const context = tryGetStContext();
  // Ordinary non-ST pages and test imports have no polling timers.
  if (!context && !document.querySelector('#chat')) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let unsubscribe: (() => void) | undefined;
  let attempts = 0;
  stopWaiting = () => {
    clearTimeout(timer);
    unsubscribe?.();
    document.removeEventListener('DOMContentLoaded', attempt);
    stopWaiting = undefined;
  };
  function attempt(): void {
    const current = tryGetStContext();
    if (current?.eventSource && document.querySelector('#chat') && document.body) {
      stopWaiting?.();
      initInkframe({ context: current });
      return;
    }
    if (!unsubscribe && current?.eventSource) unsubscribe = onStEvent('APP_READY', attempt, current);
    clearTimeout(timer);
    if (++attempts < 120) timer = setTimeout(attempt, 250);
    else stopWaiting?.();
  }
  document.addEventListener('DOMContentLoaded', attempt, { once: true });
  attempt();
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && import.meta.env.MODE !== 'test') waitForHost();
