import { createApp, defineComponent, h, nextTick, ref, shallowReactive, Teleport, toRaw, watch, type App } from 'vue';
import { annotationSession, exitAnnotationMode } from '../annotation/mode';
import { audioPlayerState } from '../audio/player';
import { cleanMessageText } from '../core/textCleaner';
import type {
  AnnotationTargetKey,
  FloorStageViewMode,
  SentenceAnnotation,
} from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  floorStageKey,
  floorStageState,
  getFloorViewMode,
  setFloorViewMode,
  setKaraokeFollowing,
} from '../state/floorStageState';
import { openGalStage } from '../state/galSession';
import type { FloorAnnotationOptions, GalFloorActionHandlers } from '../state/pipelineContract';
import { runtimeEntries } from '../state/runtime';
import { settings } from '../state/settings';
import {
  getCommittedVoiceScript,
  isVoiceScriptStale,
  voiceDataRevision,
  voiceRuntimeEntries,
} from '../state/voicePipeline';
import { useToast } from '../ui/components';
import { createShadowHost, ensureHostStyles, type ShadowHostHandle } from '../ui/shadow';
import {
  ensureMessageActionButtons,
  removeMessageActionButtons,
  setAnnotateButtonActive,
} from './actionButton';
import FloorStage from './FloorStage.vue';
import {
  closeLightboxIfMatches,
  lightboxState,
  syncLightboxAnnotation,
} from './lightboxState';

export interface HydrateMessageOptions {
  deferWindowSync?: boolean;
}

export interface DisposeMessageOptions {
  deferWindowSync?: boolean;
}

export type AnnotationEnterResult = 'entered' | 'cancelled' | 'failed';

export interface FloorHydrator {
  hydrateMessage(
    mesEl: HTMLElement,
    chatId: string,
    messageId: number,
    message: STMessage,
    options?: HydrateMessageOptions,
  ): void;
  flushHydrationWindow(): void;
  isStagePendingRender(messageId: number): boolean;
  isAnnotationTransitioning(): boolean;
  cancelAnnotationTransition(options?: { messageId?: number; restoreTheater?: boolean }): void;
  setStreamingMessageId(id: number | null): void;
  enterAnnotation(
    messageId: number,
    options?: FloorAnnotationOptions,
  ): AnnotationEnterResult | Promise<AnnotationEnterResult>;
  scrollToAnnotation(annotationId: string): boolean;
  locateSegment(chatId: string, messageId: number, swipeId: string, segmentId: string | null): boolean;
  disposeMessage(messageId: number, options?: DisposeMessageOptions): void;
  disposeAll(): void;
}

interface StageSlot {
  mountKey: string;
  chatId: string;
  messageId: number;
  swipeId: string;
  message: STMessage;
  revision: number;
  viewMode: 'story' | 'theater';
  active: boolean;
  hydrated: boolean;
  mountTarget: HTMLElement | null;
  orphanExpandSeq: number;
}

interface FloorRecord {
  chatId: string;
  messageId: number;
  swipeId: string;
  mesEl: HTMLElement;
  message: STMessage;
  hostHandle: ShadowHostHandle | null;
  slot: StageSlot;
  inViewport: boolean;
  viewMode: FloorStageViewMode;
  flashTimer: ReturnType<typeof setTimeout> | null;
  // Incremental dirty-check cache (H9)
  lastMessageText: string;
  lastMessageIsUser: boolean;
  lastMessageName: string;
  lastBucketFingerprint: string;
  lastTextCleaningSig: string;
  cachedCleanRawText: string;
  cachedCleanTextCleaningSig: string;
  cachedCleanedEmpty: boolean;
  hasActionButtons: boolean;
  lastActionButtonSig: string | null;
}

interface TheaterRestoreRecord {
  key: string;
  chatId: string;
  message: STMessage;
  swipeId: string;
  hadManual: boolean;
  previousManual: FloorStageViewMode | undefined;
}

interface PendingLocateState {
  source: 'request' | 'direct';
  seq: number;
  chatId: string;
  messageId: number;
  swipeId: string;
  segmentId: string | null;
  expiresAt: number;
  timer: ReturnType<typeof setTimeout> | null;
}

const PINNED_TAIL_COUNT = 8;
const SYNC_HYDRATE_THRESHOLD = 12;
const LOCATE_TIMEOUT_MS = 5000;

function getTextCleaningSignature(): string {
  const tc = settings.textCleaning;
  if (!tc.enabled) return `off:${tc.stripInvisibleChars ? 1 : 0}`;
  const rules = tc.rules ?? [];
  let sig = `on:${tc.stripInvisibleChars ? 1 : 0}:${rules.length}`;
  for (let i = 0; i < rules.length; i += 1) {
    const r = rules[i]!;
    sig += `|${r.id}:${r.enabled ? 1 : 0}:${r.mode}:${r.tagName ?? ''}:${r.pattern ?? ''}:${r.flags ?? ''}:${r.action}:${r.replaceWith ?? ''}:${r.order}`;
  }
  return sig;
}

function computeBucketFingerprint(message: STMessage, swipeId: string): string {
  const bucket = getMessageBucket(message, swipeId);
  const committedVoice = getCommittedVoiceScript(message, swipeId);
  const hasAnn = Boolean(bucket && bucket.annotations.length > 0);
  const hasSb = Boolean(bucket?.storyboards && bucket.storyboards.length > 0);
  const hasVoice = Boolean(committedVoice);
  if (!hasAnn && !hasSb && !hasVoice) return '';
  try {
    return JSON.stringify([
      hasAnn ? bucket!.annotations : null,
      hasSb ? bucket!.storyboards : null,
      hasVoice ? committedVoice : null,
    ]);
  } catch {
    return `fallback:${Date.now()}:${Math.random()}`;
  }
}

function resolveStagePlacement(mesEl: HTMLElement): {
  parent: HTMLElement;
  before: ChildNode | null;
  mesText: HTMLElement | null;
} {
  const mesBlock = mesEl.querySelector<HTMLElement>('.mes_block');
  if (mesBlock) {
    const directText = Array.from(mesBlock.children).find(
      (el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains('mes_text'),
    );
    if (directText) {
      return { parent: mesBlock, before: directText, mesText: directText };
    }
    const nestedText = mesBlock.querySelector<HTMLElement>('.mes_text');
    if (nestedText?.parentElement) {
      return { parent: nestedText.parentElement, before: nestedText, mesText: nestedText };
    }
    return { parent: mesBlock, before: mesBlock.firstChild, mesText: null };
  }
  const mesText = mesEl.querySelector<HTMLElement>('.mes_text');
  if (mesText?.parentElement) {
    return { parent: mesText.parentElement, before: mesText, mesText };
  }
  return { parent: mesEl, before: null, mesText: null };
}

export function createFloorHydrator(handlers: GalFloorActionHandlers): FloorHydrator {
  const floorRecords = new Map<number, FloorRecord>();
  const stageSlots = shallowReactive<StageSlot[]>([]);
  const hostToMessageId = new WeakMap<Element, number>();
  const toast = useToast();

  let activeChatId: string | null = null;
  let activeDoc: Document | null = null;
  let streamingMessageId: number | null = null;
  let pinnedLocateMessageId: number | null = null;
  let annotationPinnedMessageId: number | null = null;
  let annotationTransitionSeq = 0;
  let activeAnnotationTransitionSeq: number | null = null;
  let activeAnnotationTransitionMessageId: number | null = null;
  const annotationTransitioning = ref(false);

  function setActiveAnnotationTransition(seq: number | null, messageId: number | null = null): void {
    activeAnnotationTransitionSeq = seq;
    activeAnnotationTransitionMessageId = seq !== null ? messageId : null;
    annotationTransitioning.value = seq !== null;
  }
  let mountSeq = 0;
  let lastConsumedLocateSeq = 0;
  let directLocateSeq = 0;
  let pendingLocate: PendingLocateState | null = null;

  let poolApp: App<Element> | null = null;
  let poolContainer: HTMLDivElement | null = null;
  let intersectionObserver: IntersectionObserver | null = null;
  let stopWatchers: Array<() => void> = [];
  let detachScrollInput: (() => void) | null = null;
  const theaterRestores = new Map<string, TheaterRestoreRecord>();

  const reportAsyncError = (error: unknown): void => {
    toast.error(error instanceof Error ? error.message : String(error));
  };

  function isFloorActiveInPlayer(chatId: string, messageId: number, swipeId: string): boolean {
    return (
      audioPlayerState.status !== 'idle' &&
      audioPlayerState.status !== 'error' &&
      audioPlayerState.chatId === chatId &&
      audioPlayerState.messageId === messageId &&
      audioPlayerState.swipeId === swipeId
    );
  }

  function resolveViewModeForRecord(record: FloorRecord): FloorStageViewMode {
    const script = getCommittedVoiceScript(record.message, record.swipeId);
    const hasVoiceScript = Boolean(script && !isVoiceScriptStale(record.message, script));
    const isPlayingFloor = isFloorActiveInPlayer(record.chatId, record.messageId, record.swipeId);
    return getFloorViewMode(record.chatId, record.message, record.swipeId, settings, {
      hasVoiceScript,
      isPlayingFloor,
    });
  }

  function openAnnotationLightbox(
    annotation: SentenceAnnotation,
    target: AnnotationTargetKey,
    candidateId?: string | null,
  ): void {
    const wasOpen = lightboxState.open;
    const prevAnnotation = lightboxState.annotation;
    (
      handlers.onOpenLightbox as (
        annotation: SentenceAnnotation,
        candidateId?: string | null,
        target?: AnnotationTargetKey,
      ) => void
    )(annotation, candidateId, target);
    if (
      lightboxState.open &&
      lightboxState.target === null &&
      (!wasOpen || lightboxState.annotation !== prevAnnotation) &&
      lightboxState.annotation?.id === target.annotationId
    ) {
      lightboxState.target = target;
    }
  }

  function findLiveRecordForRestore(restore: TheaterRestoreRecord): FloorRecord | undefined {
    for (const rec of floorRecords.values()) {
      if (
        rec.chatId === restore.chatId &&
        rec.message === restore.message &&
        rec.swipeId === restore.swipeId
      ) {
        return rec;
      }
    }
    return undefined;
  }

  function applyTheaterRestoreRecord(restore: TheaterRestoreRecord): FloorRecord | undefined {
    const liveRec = findLiveRecordForRestore(restore);
    if (restore.hadManual && restore.previousManual) {
      setFloorViewMode(restore.chatId, restore.message, restore.swipeId, restore.previousManual);
    } else {
      setFloorViewMode(restore.chatId, restore.message, restore.swipeId, null);
      if (liveRec && settings.ttsEnabled !== false) {
        if (resolveViewModeForRecord(liveRec) !== 'theater') {
          setFloorViewMode(restore.chatId, restore.message, restore.swipeId, 'theater');
        }
      }
    }
    return liveRec;
  }

  function restoreTheaterRecord(key: string): void {
    const restore = theaterRestores.get(key);
    if (!restore) return;
    theaterRestores.delete(key);
    const liveRec = applyTheaterRestoreRecord(restore);
    if (liveRec) {
      syncFloorRecord(liveRec);
    }
    syncHydrationWindow();
  }

  function restoreOtherTheaterRecords(keepKey?: string): void {
    let restoredAny = false;
    for (const [key, restore] of [...theaterRestores.entries()]) {
      if (key === keepKey) continue;
      theaterRestores.delete(key);
      const liveRec = applyTheaterRestoreRecord(restore);
      if (liveRec) {
        syncFloorRecord(liveRec);
      }
      restoredAny = true;
    }
    if (restoredAny) {
      syncHydrationWindow();
    }
  }

  function restoreAllTheaterAfterAnnotation(): void {
    restoreOtherTheaterRecords(undefined);
  }

  function isStageTextReady(record: FloorRecord): boolean {
    if (!record.slot.active || !record.slot.hydrated || record.slot.viewMode !== 'story') {
      return false;
    }
    const host = record.hostHandle?.host;
    if (!host || host.hidden || !host.isConnected) return false;
    const stage = record.hostHandle?.shadowRoot?.querySelector<HTMLElement>('[data-ink-stage-text]');
    return Boolean(stage && stage.isConnected);
  }

  function isStagePendingRender(messageId: number): boolean {
    const record = floorRecords.get(messageId);
    if (!record || !record.slot.active || !record.slot.hydrated || record.slot.viewMode !== 'story') {
      return false;
    }
    if (!record.mesEl.isConnected) return false;
    const host = record.hostHandle?.host;
    if (!host || host.hidden || !host.isConnected) return false;
    const stage = record.hostHandle?.shadowRoot?.querySelector<HTMLElement>('[data-ink-stage-text]');
    return !(stage && stage.isConnected);
  }

  function isAnnotationTransitioning(): boolean {
    return annotationTransitioning.value;
  }

  function cancelAnnotationTransition(options?: { messageId?: number; restoreTheater?: boolean }): void {
    const targetMsgId = options?.messageId;
    if (
      targetMsgId !== undefined &&
      activeAnnotationTransitionMessageId !== null &&
      activeAnnotationTransitionMessageId !== targetMsgId &&
      annotationPinnedMessageId !== targetMsgId
    ) {
      return;
    }
    if (activeAnnotationTransitionSeq !== null || annotationPinnedMessageId !== null) {
      annotationTransitionSeq += 1;
      setActiveAnnotationTransition(null);
      if (targetMsgId === undefined || annotationPinnedMessageId === targetMsgId) {
        annotationPinnedMessageId = null;
      }
    }
    if (options?.restoreTheater === false) {
      if (targetMsgId === undefined) {
        theaterRestores.clear();
      } else {
        const rec = floorRecords.get(targetMsgId);
        if (rec) {
          for (const [key, restore] of [...theaterRestores.entries()]) {
            if (restore.chatId === rec.chatId && toRaw(restore.message) === toRaw(rec.message)) {
              theaterRestores.delete(key);
            }
          }
        }
      }
      syncHydrationWindow();
    } else if (theaterRestores.size > 0) {
      if (targetMsgId === undefined) {
        restoreAllTheaterAfterAnnotation();
      } else {
        const rec = floorRecords.get(targetMsgId);
        let restored = false;
        if (rec) {
          for (const [key, restore] of [...theaterRestores.entries()]) {
            if (restore.chatId === rec.chatId && toRaw(restore.message) === toRaw(rec.message)) {
              theaterRestores.delete(key);
              const liveRec = applyTheaterRestoreRecord(restore);
              if (liveRec) syncFloorRecord(liveRec);
              restored = true;
            }
          }
        }
        if (restored) syncHydrationWindow();
      }
    }
  }

  function enterAnnotation(
    messageId: number,
    options?: FloorAnnotationOptions,
  ): AnnotationEnterResult | Promise<AnnotationEnterResult> {
    let record = floorRecords.get(messageId);
    if (!record) return 'cancelled';
    const liveCtx = tryGetStContext();
    const liveMessage = liveCtx?.chat?.[messageId];
    if (liveMessage) {
      const liveChatId = getChatId(liveCtx);
      const liveSwipeId = getSwipeId(liveMessage);
      if (
        liveChatId !== record.chatId ||
        toRaw(liveMessage) !== toRaw(record.message) ||
        liveSwipeId !== record.swipeId
      ) {
        hydrateMessage(record.mesEl, liveChatId, messageId, liveMessage, { deferWindowSync: true });
        record = floorRecords.get(messageId);
        if (!record) return 'cancelled';
      }
    } else if (getSwipeId(toRaw(record.message)) !== record.swipeId) {
      hydrateMessage(record.mesEl, record.chatId, messageId, record.message, { deferWindowSync: true });
      record = floorRecords.get(messageId);
      if (!record) return 'cancelled';
    }

    if (
      (options?.chatId !== undefined && options.chatId !== record.chatId) ||
      (options?.swipeId !== undefined && options.swipeId !== record.swipeId)
    ) {
      return 'cancelled';
    }

    syncFloorRecord(record);
    const frozenChatId = record.chatId;
    const frozenMessage = toRaw(record.message);
    const frozenSwipeId = record.swipeId;
    const frozenText = frozenMessage.mes ?? '';
    const hadLiveContextMatch = Boolean(
      liveCtx &&
      getChatId(liveCtx) === frozenChatId &&
      liveCtx.chat?.[messageId] &&
      toRaw(liveCtx.chat[messageId]!) === frozenMessage,
    );
    const isFrozenRecordValid = (live: FloorRecord | undefined): live is FloorRecord => {
      if (!live) return false;
      if (
        live.chatId !== frozenChatId ||
        toRaw(live.message) !== frozenMessage ||
        live.swipeId !== frozenSwipeId ||
        getSwipeId(frozenMessage) !== frozenSwipeId ||
        (frozenMessage.mes ?? '') !== frozenText ||
        !live.mesEl.isConnected
      ) {
        return false;
      }
      if (hadLiveContextMatch) {
        const currentCtx = tryGetStContext();
        const currentMsg = currentCtx?.chat?.[messageId];
        if (
          !currentCtx ||
          getChatId(currentCtx) !== frozenChatId ||
          !currentMsg ||
          toRaw(currentMsg) !== frozenMessage ||
          getSwipeId(currentMsg) !== frozenSwipeId ||
          (currentMsg.mes ?? '') !== frozenText
        ) {
          return false;
        }
      }
      return true;
    };
    const targetKey = floorStageKey(frozenChatId, frozenMessage, frozenSwipeId);
    const mySeq = ++annotationTransitionSeq;
    setActiveAnnotationTransition(mySeq, record.messageId);

    const finishTransitionSync = (): void => {
      if (activeAnnotationTransitionSeq === mySeq) {
        setActiveAnnotationTransition(null);
      }
      if (annotationPinnedMessageId === record.messageId) {
        annotationPinnedMessageId = null;
      }
    };

    const annotatingSameFloor =
      annotationSession.active &&
      annotationSession.messageId === record.messageId &&
      annotationSession.chatId === record.chatId &&
      annotationSession.swipeId === record.swipeId;

    // Cross-floor switch: exit old annotation and orderly return any other floor's theater view.
    if (annotationSession.active && !annotatingSameFloor) {
      exitAnnotationMode();
    }
    restoreOtherTheaterRecords(targetKey);

    // Raw / yielded floor (editing, streaming, raw view, or empty text)
    if (!record.slot.active) {
      theaterRestores.delete(targetKey);
      if (annotationPinnedMessageId !== null) {
        annotationPinnedMessageId = null;
      }
      try {
        const result: unknown = handlers.onEnterAnnotation(record.messageId, record.mesEl, options);
        if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
          return Promise.resolve(result as PromiseLike<void>)
            .then((): AnnotationEnterResult =>
              annotationTransitionSeq !== mySeq
                ? 'cancelled'
                : annotationSession.active
                  ? 'entered'
                  : 'failed',
            )
            .catch((error): AnnotationEnterResult => {
              reportAsyncError(error);
              return annotationTransitionSeq !== mySeq ? 'cancelled' : 'failed';
            })
            .then((outcome) => {
              if (activeAnnotationTransitionSeq === mySeq) {
                setActiveAnnotationTransition(null);
              }
              return outcome;
            });
        }
      } catch (error) {
        finishTransitionSync();
        reportAsyncError(error);
        return annotationTransitionSeq !== mySeq ? 'cancelled' : 'failed';
      }
      finishTransitionSync();
      return annotationTransitionSeq !== mySeq
        ? 'cancelled'
        : annotationSession.active
          ? 'entered'
          : 'failed';
    }

    // Active stage: preserve existing theaterRestore on same-floor mode switch, or record when leaving theater
    if (record.viewMode === 'theater') {
      if (!theaterRestores.has(targetKey)) {
        theaterRestores.set(targetKey, {
          key: targetKey,
          chatId: record.chatId,
          message: record.message,
          swipeId: record.swipeId,
          hadManual: Object.hasOwn(floorStageState.viewModeByFloor, targetKey),
          previousManual: floorStageState.viewModeByFloor[targetKey],
        });
      }
      setFloorViewMode(record.chatId, record.message, record.swipeId, 'story');
      syncFloorRecord(record);
    }

    // Pin target floor into hydration window before entering annotation
    annotationPinnedMessageId = record.messageId;
    syncHydrationWindow();
    const doc = record.mesEl.ownerDocument ?? activeDoc;
    if (doc) ensurePoolMounted(doc);

    // Fast path: stage is already hydrated in story mode with a connected [data-ink-stage-text]
    if (isStageTextReady(record)) {
      try {
        const result: unknown = handlers.onEnterAnnotation(record.messageId, record.mesEl, options);
        if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
          return Promise.resolve(result as PromiseLike<void>)
            .then((): AnnotationEnterResult =>
              annotationTransitionSeq !== mySeq
                ? 'cancelled'
                : annotationSession.active
                  ? 'entered'
                  : 'failed',
            )
            .catch((error): AnnotationEnterResult => {
              reportAsyncError(error);
              return annotationTransitionSeq !== mySeq ? 'cancelled' : 'failed';
            })
            .then((outcome): AnnotationEnterResult => {
              if (annotationTransitionSeq !== mySeq) return 'cancelled';
              finishTransitionSync();
              if (!annotationSession.active && theaterRestores.has(targetKey)) {
                restoreTheaterRecord(targetKey);
              }
              return outcome;
            });
        }
      } catch (error) {
        finishTransitionSync();
        if (!annotationSession.active && theaterRestores.has(targetKey)) {
          restoreTheaterRecord(targetKey);
        }
        reportAsyncError(error);
        return annotationTransitionSeq !== mySeq ? 'cancelled' : 'failed';
      }
      finishTransitionSync();
      if (!annotationSession.active && theaterRestores.has(targetKey)) {
        restoreTheaterRecord(targetKey);
      }
      return annotationTransitionSeq !== mySeq
        ? 'cancelled'
        : annotationSession.active
          ? 'entered'
          : 'failed';
    }

    // Async path: wait for Vue Teleport to render connected [data-ink-stage-text] inside ShadowRoot
    return nextTick().then(async (): Promise<AnnotationEnterResult> => {
      if (annotationTransitionSeq !== mySeq) return 'cancelled';
      let live = floorRecords.get(messageId);
      if (!isFrozenRecordValid(live)) {
        finishTransitionSync();
        if (theaterRestores.has(targetKey)) restoreTheaterRecord(targetKey);
        return 'cancelled';
      }
      if (live.slot.active && !isStageTextReady(live)) {
        syncFloorRecord(live);
        syncHydrationWindow();
        await nextTick();
        if (annotationTransitionSeq !== mySeq) return 'cancelled';
        live = floorRecords.get(messageId);
        if (!isFrozenRecordValid(live)) {
          finishTransitionSync();
          if (theaterRestores.has(targetKey)) restoreTheaterRecord(targetKey);
          return 'cancelled';
        }
      }
      // Never fall back to hidden .mes_text while stage is active
      if (live.slot.active && !isStageTextReady(live)) {
        finishTransitionSync();
        if (theaterRestores.has(targetKey)) restoreTheaterRecord(targetKey);
        return 'failed';
      }
      try {
        await Promise.resolve(handlers.onEnterAnnotation(live.messageId, live.mesEl, options));
      } catch (error) {
        if (annotationTransitionSeq !== mySeq) return 'cancelled';
        finishTransitionSync();
        if (!annotationSession.active && theaterRestores.has(targetKey)) {
          restoreTheaterRecord(targetKey);
        }
        reportAsyncError(error);
        return 'failed';
      }
      if (annotationTransitionSeq !== mySeq) return 'cancelled';
      finishTransitionSync();
      if (!annotationSession.active && theaterRestores.has(targetKey)) {
        restoreTheaterRecord(targetKey);
      }
      return annotationSession.active ? 'entered' : 'failed';
    });
  }

  function enterAnnotationFromStage(
    messageId: number,
    mode: 'illustration' | 'comic',
  ): AnnotationEnterResult | Promise<AnnotationEnterResult> {
    return enterAnnotation(messageId, { mode });
  }

  function handleOpenGalStage(messageId: number): void {
    const record = floorRecords.get(messageId);
    if (!record) return;
    const payload = {
      chatId: record.chatId,
      messageId: record.messageId,
      swipeId: record.swipeId,
    };
    if (handlers.onOpenGalStage) {
      handlers.onOpenGalStage(payload);
    } else {
      void openGalStage(payload);
    }
  }

  function handleSwitchViewMode(messageId: number, nextMode: FloorStageViewMode): void {
    const record = floorRecords.get(messageId);
    if (!record) return;
    const key = floorStageKey(record.chatId, record.message, record.swipeId);
    theaterRestores.delete(key);
    if (annotationPinnedMessageId === messageId) {
      annotationTransitionSeq += 1;
      setActiveAnnotationTransition(null);
      annotationPinnedMessageId = null;
    }
    if (
      annotationSession.active &&
      annotationSession.messageId === messageId &&
      nextMode !== record.viewMode
    ) {
      exitAnnotationMode();
    }
    setFloorViewMode(record.chatId, record.message, record.swipeId, nextMode);
    syncFloorRecord(record);
    syncHydrationWindow();
  }

  function ensurePoolMounted(doc: Document): void {
    if (poolApp && poolContainer && poolContainer.ownerDocument === doc && poolContainer.isConnected) {
      return;
    }
    teardownPool();
    activeDoc = doc;
    poolContainer = doc.createElement('div');
    poolContainer.setAttribute('data-inkframe-stage-pool', 'true');
    poolContainer.setAttribute('data-inkframe-ignore', 'true');
    poolContainer.style.display = 'none';
    (doc.body ?? doc.documentElement).appendChild(poolContainer);

    const StagePool = defineComponent({
      name: 'InkframeFloorStagePool',
      setup() {
        return () =>
          stageSlots
            .filter((slot) => slot.active && slot.hydrated && slot.mountTarget !== null)
            .map((slot) =>
              h(Teleport, { key: slot.mountKey, to: slot.mountTarget! }, [
                h(FloorStage, {
                  chatId: slot.chatId,
                  messageId: slot.messageId,
                  swipeId: slot.swipeId,
                  message: slot.message,
                  revision: slot.revision,
                  viewMode: slot.viewMode,
                  handlers,
                  isAnnotating:
                    annotationSession.active && annotationSession.messageId === slot.messageId,
                  annotationMode: annotationSession.mode,
                  orphanExpandSeq: slot.orphanExpandSeq,
                  onSwitchViewMode: (nextMode: FloorStageViewMode) => {
                    handleSwitchViewMode(slot.messageId, nextMode);
                  },
                  onOpenGalStage: () => {
                    handleOpenGalStage(slot.messageId);
                  },
                  onAnnotate: (mode: 'illustration' | 'comic') => {
                    void enterAnnotationFromStage(slot.messageId, mode);
                  },
                  onOpenAnnotationLightbox: (
                    annotation: SentenceAnnotation,
                    candidateId?: string | null,
                  ) => {
                    openAnnotationLightbox(
                      annotation,
                      {
                        chatId: slot.chatId,
                        messageId: slot.messageId,
                        swipeId: slot.swipeId,
                        annotationId: annotation.id,
                      },
                      candidateId,
                    );
                  },
                  onSyncAndRerun: (annotationId: string) => {
                    const fn = handlers.onSyncAndRerunPrompt;
                    if (!fn) return;
                    const domText = cleanMessageText(
                      slot.message.mes ?? '',
                      settings.textCleaning,
                    ).cleanedText;
                    void Promise.resolve(
                      fn(slot.messageId, slot.swipeId, annotationId, { domText }),
                    ).catch(reportAsyncError);
                  },
                  onDismissDrift: (annotationId: string) => {
                    const fn = handlers.onDismissDrift;
                    if (!fn) return;
                    const domText = cleanMessageText(
                      slot.message.mes ?? '',
                      settings.textCleaning,
                    ).cleanedText;
                    void Promise.resolve(
                      fn(slot.messageId, slot.swipeId, annotationId, { domText }),
                    ).catch(reportAsyncError);
                  },
                }),
              ]),
            );
      },
    });

    poolApp = createApp(StagePool);
    poolApp.mount(poolContainer);
  }

  function teardownPool(): void {
    if (poolApp) {
      poolApp.unmount();
      poolApp = null;
    }
    if (poolContainer) {
      poolContainer.remove();
      poolContainer = null;
    }
  }

  function ensureIntersectionObserver(): IntersectionObserver | null {
    if (intersectionObserver) return intersectionObserver;
    if (typeof IntersectionObserver !== 'function') return null;
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const entry of entries) {
          const messageId = hostToMessageId.get(entry.target);
          if (messageId === undefined) continue;
          const record = floorRecords.get(messageId);
          if (!record) continue;
          if (record.inViewport !== entry.isIntersecting) {
            record.inViewport = entry.isIntersecting;
            changed = true;
          }
        }
        if (changed) {
          syncHydrationWindow();
        }
      },
      { rootMargin: '800px 0px' },
    );
    return intersectionObserver;
  }

  function teardownIntersectionObserver(): void {
    if (intersectionObserver) {
      intersectionObserver.disconnect();
      intersectionObserver = null;
    }
  }

  function isChatScrollOrigin(event: Event): boolean {
    const doc = activeDoc ?? (typeof document !== 'undefined' ? document : null);
    if (!doc) return false;
    const chatEl = doc.querySelector('#chat');
    const appHost = doc.getElementById('inkframe-app-host');
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    if (appHost) {
      for (const node of path) {
        if (node === appHost) return false;
      }
      if (event.target instanceof Node && appHost.contains(event.target)) {
        return false;
      }
    }
    if (!chatEl) return false;
    for (const node of path) {
      if (node === chatEl) return true;
      if (node instanceof ShadowRoot && chatEl.contains(node.host)) return true;
    }
    if (event.target instanceof Node) {
      if (chatEl.contains(event.target)) return true;
      const root = event.target.getRootNode?.();
      if (root instanceof ShadowRoot && chatEl.contains(root.host)) return true;
    }
    return false;
  }

  function attachScrollInputGuard(): void {
    if (detachScrollInput) return;
    const win = activeDoc?.defaultView ?? (typeof window !== 'undefined' ? window : null);
    if (!win) return;

    const onUserScrollGesture = (event: Event) => {
      if (!floorStageState.karaokeFollowing) return;
      if (!isChatScrollOrigin(event)) return;
      setKaraokeFollowing(false);
    };
    const onPointerDown = (event: Event) => {
      if (!floorStageState.karaokeFollowing) return;
      if (!isChatScrollOrigin(event)) return;
      const doc = activeDoc ?? (typeof document !== 'undefined' ? document : null);
      const chatEl = doc?.querySelector('#chat');
      if (chatEl && event.target === chatEl) {
        setKaraokeFollowing(false);
      }
    };

    win.addEventListener('wheel', onUserScrollGesture, { capture: true, passive: true });
    win.addEventListener('touchmove', onUserScrollGesture, { capture: true, passive: true });
    win.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });

    detachScrollInput = () => {
      win.removeEventListener('wheel', onUserScrollGesture, true);
      win.removeEventListener('touchmove', onUserScrollGesture, true);
      win.removeEventListener('pointerdown', onPointerDown, true);
      detachScrollInput = null;
    };
  }

  function syncScrollInputGuard(): void {
    const active =
      audioPlayerState.status === 'playing' || audioPlayerState.status === 'loading';
    if (active && floorRecords.size > 0) {
      attachScrollInputGuard();
    } else if (detachScrollInput) {
      detachScrollInput();
    }
  }

  function ensureStageHost(record: FloorRecord): ShadowHostHandle {
    const doc = record.mesEl.ownerDocument ?? document;
    const { parent, before } = resolveStagePlacement(record.mesEl);

    if (record.hostHandle) {
      const host = record.hostHandle.host;
      if (host.parentElement !== parent || (before && host.nextSibling !== before)) {
        parent.insertBefore(host, before);
      }
      return record.hostHandle;
    }

    // Reuse any stray .ink-stage-host? Clean up stray ones first for strict single-host invariant.
    for (const stray of record.mesEl.querySelectorAll<HTMLElement>('.ink-stage-host')) {
      stray.remove();
    }

    const hostHandle = createShadowHost({
      className: 'ink-stage-host',
      env: { doc, win: doc.defaultView ?? undefined },
    });
    hostHandle.host.setAttribute('data-inkframe-ignore', 'true');
    hostHandle.host.setAttribute('data-ink-stage-host', String(record.messageId));
    parent.insertBefore(hostHandle.host, before);

    record.hostHandle = hostHandle;
    record.slot.mountTarget = hostHandle.mountTarget;
    hostToMessageId.set(hostHandle.host, record.messageId);
    ensureIntersectionObserver()?.observe(hostHandle.host);
    return hostHandle;
  }

  function syncHydrationWindow(): void {
    const activeRecords: FloorRecord[] = [];
    for (const rec of floorRecords.values()) {
      if (rec.slot.active) activeRecords.push(rec);
    }
    activeRecords.sort((a, b) => a.messageId - b.messageId);

    const syncAll =
      typeof IntersectionObserver !== 'function' || floorRecords.size <= SYNC_HYDRATE_THRESHOLD;

    const pinnedIds = new Set<number>();
    const tailStart = Math.max(0, activeRecords.length - PINNED_TAIL_COUNT);
    for (let i = tailStart; i < activeRecords.length; i += 1) {
      pinnedIds.add(activeRecords[i]!.messageId);
    }
    if (annotationSession.active && annotationSession.messageId !== null) {
      pinnedIds.add(annotationSession.messageId);
    }
    if (annotationPinnedMessageId !== null) {
      pinnedIds.add(annotationPinnedMessageId);
    }
    if (pinnedLocateMessageId !== null) {
      pinnedIds.add(pinnedLocateMessageId);
    }
    if (pendingLocate !== null) {
      pinnedIds.add(pendingLocate.messageId);
    }
    if (floorStageState.locateRequest) {
      pinnedIds.add(floorStageState.locateRequest.messageId);
    }

    let activeTaskFloors: Set<string> | null = null;
    if (!syncAll && (runtimeEntries.size > 0 || voiceRuntimeEntries.size > 0)) {
      activeTaskFloors = new Set<string>();
      for (const rt of runtimeEntries.values()) {
        if (rt.phase !== 'error') {
          activeTaskFloors.add(`${rt.target.chatId}\0${rt.target.messageId}\0${rt.target.swipeId}`);
        }
      }
      for (const vrt of voiceRuntimeEntries.values()) {
        if (vrt.phase !== 'error') {
          activeTaskFloors.add(`${vrt.chatId}\0${vrt.messageId}\0${vrt.swipeId}`);
        }
      }
    }

    for (const rec of activeRecords) {
      const shouldHydrate =
        syncAll ||
        rec.inViewport ||
        pinnedIds.has(rec.messageId) ||
        isFloorActiveInPlayer(rec.chatId, rec.messageId, rec.swipeId) ||
        (activeTaskFloors !== null &&
          activeTaskFloors.has(`${rec.chatId}\0${rec.messageId}\0${rec.swipeId}`));

      if (rec.slot.hydrated !== shouldHydrate) {
        rec.slot.hydrated = shouldHydrate;
      }
      if (rec.hostHandle) {
        const wantPlaceholder = !shouldHydrate;
        const host = rec.hostHandle.host;
        if (host.classList.contains('ink-stage-host--placeholder') !== wantPlaceholder) {
          if (wantPlaceholder) {
            host.classList.add('ink-stage-host--placeholder');
          } else {
            host.classList.remove('ink-stage-host--placeholder');
          }
        }
      }
    }
  }

  function syncFloorRecord(record: FloorRecord, precomputedTextCleaningSig?: string): void {
    const { parent, before, mesText } = resolveStagePlacement(record.mesEl);
    const rawText = record.message.mes ?? '';
    const rawIsUser = Boolean(record.message.is_user);
    const textCleaningSig = precomputedTextCleaningSig ?? getTextCleaningSignature();
    if (rawText !== record.cachedCleanRawText || textCleaningSig !== record.cachedCleanTextCleaningSig) {
      record.cachedCleanedEmpty =
        cleanMessageText(rawText, settings.textCleaning).cleanedText.trim() === '';
      record.cachedCleanRawText = rawText;
      record.cachedCleanTextCleaningSig = textCleaningSig;
    }
    if (
      rawText !== record.lastMessageText ||
      rawIsUser !== record.lastMessageIsUser ||
      textCleaningSig !== record.lastTextCleaningSig
    ) {
      record.lastMessageText = rawText;
      record.lastMessageIsUser = rawIsUser;
      record.lastTextCleaningSig = textCleaningSig;
      record.slot.revision += 1;
    }
    const isEmptyCleaned = record.cachedCleanedEmpty;
    const isEditing = record.mesEl.getElementsByClassName('edit_textarea').length > 0;
    const isStreaming = streamingMessageId === record.messageId;
    const viewMode = resolveViewModeForRecord(record);
    record.viewMode = viewMode;

    const shouldYield =
      viewMode === 'raw' ||
      isEditing ||
      isStreaming ||
      isEmptyCleaned;

    if (shouldYield) {
      if (mesText && mesText !== record.mesEl && mesText.classList.contains('ink-floor-underlying--hidden')) {
        mesText.classList.remove('ink-floor-underlying--hidden');
      }
      if (record.slot.active) record.slot.active = false;
      if (record.slot.hydrated) record.slot.hydrated = false;
      if (record.hostHandle && !record.hostHandle.host.hidden) {
        record.hostHandle.host.hidden = true;
      }

      const canEnterGal = !isEditing && !isStreaming && !isEmptyCleaned;
      const canEnterStage = settings.floorStageEnabled !== false && canEnterGal;
      const voiceEnabled = settings.ttsEnabled !== false;
      const isAnnotatingThis =
        annotationSession.active && annotationSession.messageId === record.messageId;
      const actionSig = `${record.messageId}|${canEnterStage ? 1 : 0}|${canEnterGal ? 1 : 0}|${voiceEnabled ? 1 : 0}|${isAnnotatingThis ? 1 : 0}|${isAnnotatingThis ? annotationSession.mode : ''}`;
      const existingActions = record.hasActionButtons
        ? record.mesEl.querySelector<HTMLElement>('.ink-floor-actions[data-inkframe-ignore="true"]')
        : null;
      const actionsInPlace = Boolean(
        existingActions &&
          existingActions.parentElement === parent &&
          (!before || existingActions.nextSibling === before),
      );
      if (!actionsInPlace || record.lastActionButtonSig !== actionSig) {
        ensureMessageActionButtons(record.mesEl, record.messageId, {
          onAnnotateImage: (id) => {
            void enterAnnotation(id, { mode: 'illustration' });
          },
          onAnnotateComic: (id) => {
            void enterAnnotation(id, { mode: 'comic' });
          },
          ...(canEnterGal
            ? {
                onOpenGal: (id) => {
                  handleOpenGalStage(id);
                },
              }
            : {}),
          ...(canEnterStage
            ? {
                onSwitchToStory: (id) => {
                  handleSwitchViewMode(id, 'story');
                },
                ...(voiceEnabled
                  ? {
                      onSwitchToTheater: (id) => {
                        handleSwitchViewMode(id, 'theater');
                      },
                    }
                  : {}),
              }
            : {}),
        });
        setAnnotateButtonActive(record.mesEl, isAnnotatingThis, annotationSession.mode);
        record.hasActionButtons = true;
        record.lastActionButtonSig = actionSig;
      }
      return;
    }

    // Stage Active: hide underlying .mes_text without mutating any node inside it
    if (record.hasActionButtons) {
      removeMessageActionButtons(record.mesEl);
      record.hasActionButtons = false;
      record.lastActionButtonSig = null;
    }
    const hostHandle = ensureStageHost(record);
    if (hostHandle.host.hidden) {
      hostHandle.host.hidden = false;
    }
    if (
      mesText &&
      mesText !== record.mesEl &&
      !mesText.classList.contains('ink-floor-underlying--hidden')
    ) {
      mesText.classList.add('ink-floor-underlying--hidden');
    }
    if (record.slot.viewMode !== viewMode) {
      record.slot.viewMode = viewMode;
    }
    if (!record.slot.active) {
      record.slot.active = true;
    }
    if (record.slot.mountTarget !== hostHandle.mountTarget) {
      record.slot.mountTarget = hostHandle.mountTarget;
    }
  }

  function syncAllFloors(): void {
    const textCleaningSig = getTextCleaningSignature();
    for (const record of floorRecords.values()) {
      syncFloorRecord(record, textCleaningSig);
    }
    syncHydrationWindow();
    syncScrollInputGuard();
  }

  function ensureWatchers(): void {
    if (stopWatchers.length > 0) return;

    stopWatchers.push(
      watch(
        () => [
          settings.floorStageEnabled,
          settings.floorStageTheaterByDefault,
          settings.floorStageStyle,
          settings.ttsEnabled,
          floorStageState.revision,
          Object.entries(floorStageState.viewModeByFloor)
            .map(([k, v]) => `${k}=${v}`)
            .join('|'),
          audioPlayerState.status,
          audioPlayerState.chatId,
          audioPlayerState.messageId,
          audioPlayerState.swipeId,
          voiceDataRevision.value,
          runtimeEntries.size,
          voiceRuntimeEntries.size,
          annotationSession.active,
          annotationSession.messageId,
          annotationSession.mode,
        ],
        () => {
          syncAllFloors();
        },
        { flush: 'sync' },
      ),
      watch(
        () => settings.textCleaning,
        () => {
          for (const rec of floorRecords.values()) {
            rec.slot.revision += 1;
          }
          syncAllFloors();
        },
        { deep: true },
      ),
      watch(
        () => [annotationSession.active, annotationSession.messageId] as const,
        ([active, activeMessageId]) => {
          if (activeAnnotationTransitionSeq !== null) return;
          if (!active) {
            if (theaterRestores.size > 0) {
              restoreAllTheaterAfterAnnotation();
            }
            return;
          }
          if (theaterRestores.size > 0) {
            const currentRecord =
              activeMessageId !== null ? floorRecords.get(activeMessageId) : undefined;
            const keepKey = currentRecord
              ? floorStageKey(currentRecord.chatId, currentRecord.message, currentRecord.swipeId)
              : undefined;
            restoreOtherTheaterRecords(keepKey);
          }
        },
        { flush: 'sync' },
      ),
      watch(
        () => floorStageState.locateRequest?.seq ?? 0,
        (seq) => {
          const req = floorStageState.locateRequest;
          if (!req || seq === 0) {
            if (pendingLocate?.source === 'request') clearPendingLocate();
            return;
          }
          if (seq <= lastConsumedLocateSeq) return;
          schedulePendingLocate('request', seq, req.chatId, req.messageId, req.swipeId, req.segmentId);
          tryConsumePendingLocate();
        },
      ),
    );
  }

  function stopAllWatchers(): void {
    for (const stop of stopWatchers.splice(0)) {
      stop();
    }
    if (detachScrollInput) {
      detachScrollInput();
    }
  }

  function syncFloorLightbox(chatId: string, messageId: number, swipeId: string, message: STMessage): void {
    if (!lightboxState.open || lightboxState.mode !== 'annotation') return;
    const target = lightboxState.target;
    if (
      !target ||
      target.chatId !== chatId ||
      target.messageId !== messageId ||
      target.swipeId !== swipeId
    ) {
      return;
    }
    const bucket = getMessageBucket(message, swipeId);
    const matched = bucket?.annotations.find((ann) => ann.id === target.annotationId);
    if (matched) {
      syncLightboxAnnotation(target, structuredClone(matched));
    } else {
      closeLightboxIfMatches(target);
    }
  }

  function hydrateMessage(
    mesEl: HTMLElement,
    chatId: string,
    messageId: number,
    message: STMessage,
    options?: HydrateMessageOptions,
  ): void {
    const doc = mesEl.ownerDocument ?? document;
    ensureHostStyles(doc);
    activeDoc = doc;

    if (activeChatId !== null && activeChatId !== chatId) {
      disposeAll();
    }
    activeChatId = chatId;

    const swipeId = getSwipeId(message);
    const rawText = message.mes ?? '';
    const rawIsUser = Boolean(message.is_user);
    const rawName = message.name ?? '';
    const textCleaningSig = getTextCleaningSignature();
    const bucketFp = computeBucketFingerprint(message, swipeId);
    const existing = floorRecords.get(messageId);

    if (existing) {
      const changedBranch = existing.chatId !== chatId || existing.swipeId !== swipeId;
      const changedElement = existing.mesEl !== mesEl;
      if (changedBranch) {
        closeLightboxIfMatches({
          chatId: existing.chatId,
          messageId: existing.messageId,
          swipeId: existing.swipeId,
        });
      }
      if (changedElement) {
        const oldText = existing.mesEl.querySelector<HTMLElement>('.mes_text');
        if (oldText?.classList.contains('ink-floor-underlying--hidden')) {
          oldText.classList.remove('ink-floor-underlying--hidden');
        }
        removeMessageActionButtons(existing.mesEl);
        if (existing.hostHandle) {
          intersectionObserver?.unobserve(existing.hostHandle.host);
          existing.hostHandle.dispose();
          existing.hostHandle.host.remove();
          existing.hostHandle = null;
          existing.slot.mountTarget = null;
          existing.slot.mountKey = `stage-${++mountSeq}`;
        }
        existing.mesEl = mesEl;
        existing.hasActionButtons = true;
        existing.lastActionButtonSig = null;
      }

      const dataChanged =
        changedBranch ||
        changedElement ||
        existing.message !== message ||
        existing.lastMessageText !== rawText ||
        existing.lastMessageIsUser !== rawIsUser ||
        existing.lastMessageName !== rawName ||
        existing.lastBucketFingerprint !== bucketFp ||
        existing.lastTextCleaningSig !== textCleaningSig;

      if (dataChanged) {
        if (
          existing.cachedCleanRawText !== rawText ||
          existing.cachedCleanTextCleaningSig !== textCleaningSig
        ) {
          existing.cachedCleanedEmpty =
            cleanMessageText(rawText, settings.textCleaning).cleanedText.trim() === '';
          existing.cachedCleanRawText = rawText;
          existing.cachedCleanTextCleaningSig = textCleaningSig;
        }
        existing.chatId = chatId;
        existing.swipeId = swipeId;
        existing.message = message;
        existing.lastMessageText = rawText;
        existing.lastMessageIsUser = rawIsUser;
        existing.lastMessageName = rawName;
        existing.lastBucketFingerprint = bucketFp;
        existing.lastTextCleaningSig = textCleaningSig;
        if (existing.slot.chatId !== chatId) existing.slot.chatId = chatId;
        if (existing.slot.swipeId !== swipeId) existing.slot.swipeId = swipeId;
        if (existing.slot.message !== message) existing.slot.message = message;
        existing.slot.revision += 1;
      }

      syncFloorLightbox(chatId, messageId, swipeId, message);
      syncFloorRecord(existing, textCleaningSig);
      ensurePoolMounted(doc);
      ensureWatchers();
      if (!options?.deferWindowSync) {
        syncHydrationWindow();
        syncScrollInputGuard();
        pickupUnconsumedLocateRequest();
        if (
          pendingLocate &&
          pendingLocate.messageId === messageId &&
          pendingLocate.chatId === chatId &&
          pendingLocate.swipeId === swipeId
        ) {
          tryConsumePendingLocate();
        }
      }
      return;
    }

    const slot = shallowReactive<StageSlot>({
      mountKey: `stage-${++mountSeq}`,
      chatId,
      messageId,
      swipeId,
      message,
      revision: 1,
      viewMode: 'story',
      active: false,
      hydrated: false,
      mountTarget: null,
      orphanExpandSeq: 0,
    });
    stageSlots.push(slot);

    const record: FloorRecord = {
      chatId,
      messageId,
      swipeId,
      mesEl,
      message,
      hostHandle: null,
      slot,
      inViewport: false,
      viewMode: 'story',
      flashTimer: null,
      lastMessageText: rawText,
      lastMessageIsUser: rawIsUser,
      lastMessageName: rawName,
      lastBucketFingerprint: bucketFp,
      lastTextCleaningSig: textCleaningSig,
      cachedCleanRawText: rawText,
      cachedCleanTextCleaningSig: textCleaningSig,
      cachedCleanedEmpty:
        cleanMessageText(rawText, settings.textCleaning).cleanedText.trim() === '',
      hasActionButtons: true,
      lastActionButtonSig: null,
    };
    floorRecords.set(messageId, record);

    syncFloorLightbox(chatId, messageId, swipeId, message);
    syncFloorRecord(record, textCleaningSig);
    ensurePoolMounted(doc);
    ensureWatchers();
    if (!options?.deferWindowSync) {
      syncHydrationWindow();
      syncScrollInputGuard();
      pickupUnconsumedLocateRequest();
      if (
        pendingLocate &&
        pendingLocate.messageId === messageId &&
        pendingLocate.chatId === chatId &&
        pendingLocate.swipeId === swipeId
      ) {
        tryConsumePendingLocate();
      }
    }
  }

  function flushHydrationWindow(): void {
    syncHydrationWindow();
    syncScrollInputGuard();
    pickupUnconsumedLocateRequest();
    if (pendingLocate) {
      tryConsumePendingLocate();
    }
  }

  function setStreamingMessageId(id: number | null): void {
    if (streamingMessageId === id) return;
    const prevId = streamingMessageId;
    streamingMessageId = id;
    if (prevId !== null) {
      const prevRec = floorRecords.get(prevId);
      if (prevRec) syncFloorRecord(prevRec);
    }
    if (id !== null) {
      const nextRec = floorRecords.get(id);
      if (nextRec) syncFloorRecord(nextRec);
    }
    syncHydrationWindow();
  }

  function flashElement(record: FloorRecord, el: HTMLElement, className: string): void {
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    el.classList.remove(className);
    el.classList.add(className);
    if (record.flashTimer !== null) {
      clearTimeout(record.flashTimer);
    }
    record.flashTimer = setTimeout(() => {
      el.classList.remove(className);
      record.flashTimer = null;
    }, 1200);
  }

  function scrollToAnnotation(annotationId: string): boolean {
    for (const record of floorRecords.values()) {
      const bucket = getMessageBucket(record.message, record.swipeId);
      const hasStandalone = bucket?.annotations.some((ann) => ann.id === annotationId) ?? false;
      const comicPage = (bucket?.storyboards ?? []).find((page) =>
        page.panels.some((panel) => panel.annotationId === annotationId),
      );
      if (!hasStandalone && !comicPage) continue;

      if (!record.slot.active && settings.floorStageEnabled !== false) {
        setFloorViewMode(record.chatId, record.message, record.swipeId, 'story');
        syncFloorRecord(record);
      }
      record.slot.hydrated = true;
      record.slot.orphanExpandSeq += 1;

      const tryFocus = (): boolean => {
        const shadow = record.hostHandle?.shadowRoot;
        if (!shadow) return false;
        const cardWrap =
          Array.from(shadow.querySelectorAll<HTMLElement>('[data-inkframe-card-id]')).find(
            (el) => el.getAttribute('data-inkframe-card-id') === annotationId,
          ) ??
          (comicPage
            ? Array.from(shadow.querySelectorAll<HTMLElement>('[data-inkframe-comic-card-id]')).find(
                (el) => el.getAttribute('data-inkframe-comic-card-id') === comicPage.id,
              )
            : undefined);
        if (!cardWrap) return false;
        const cardEl = cardWrap.querySelector<HTMLElement>('.ink-card') ?? cardWrap;
        flashElement(record, cardEl, 'ink-card--flash');
        return true;
      };

      if (!tryFocus()) {
        void nextTick(() => {
          if (!tryFocus()) {
            record.mesEl.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
          }
        });
      }
      return true;
    }
    return false;
  }

  function clearPendingLocate(): void {
    if (pendingLocate?.timer) {
      clearTimeout(pendingLocate.timer);
    }
    pendingLocate = null;
  }

  function isPendingLocateValidInChat(target: {
    chatId: string;
    messageId: number;
    swipeId: string;
  }): boolean {
    if (activeChatId !== null && activeChatId !== target.chatId) {
      return false;
    }
    const ctx = tryGetStContext();
    if (ctx) {
      if (getChatId(ctx) !== target.chatId) return false;
      const msg = ctx.chat?.[target.messageId];
      if (!msg || msg.is_system || getSwipeId(msg) !== target.swipeId) return false;
    }
    return true;
  }

  function schedulePendingLocate(
    source: 'request' | 'direct',
    seq: number,
    chatId: string,
    messageId: number,
    swipeId: string,
    segmentId: string | null,
  ): void {
    clearPendingLocate();
    pinnedLocateMessageId = messageId;
    const state: PendingLocateState = {
      source,
      seq,
      chatId,
      messageId,
      swipeId,
      segmentId,
      expiresAt: Date.now() + LOCATE_TIMEOUT_MS,
      timer: setTimeout(() => {
        if (pendingLocate === state) {
          clearPendingLocate();
        }
      }, LOCATE_TIMEOUT_MS),
    };
    pendingLocate = state;
  }

  function pickupUnconsumedLocateRequest(): void {
    const req = floorStageState.locateRequest;
    if (!req || req.seq <= lastConsumedLocateSeq) return;
    if (pendingLocate && pendingLocate.source === 'request' && pendingLocate.seq === req.seq) {
      pendingLocate.messageId = req.messageId;
      pendingLocate.swipeId = req.swipeId;
      pinnedLocateMessageId = req.messageId;
      return;
    }
    schedulePendingLocate('request', req.seq, req.chatId, req.messageId, req.swipeId, req.segmentId);
  }

  function markLocateConsumed(state: PendingLocateState): void {
    if (state.source === 'request') {
      lastConsumedLocateSeq = Math.max(lastConsumedLocateSeq, state.seq);
    }
    if (pendingLocate === state) {
      clearPendingLocate();
    }
  }

  function focusSegmentOnRecord(record: FloorRecord, segmentId: string | null): boolean {
    if (!record.mesEl.isConnected) return false;
    const shadow = record.hostHandle?.shadowRoot;
    if (segmentId) {
      if (!shadow) return false;
      const segEl = Array.from(shadow.querySelectorAll<HTMLElement>('[data-ink-seg-id]')).find(
        (el) => el.getAttribute('data-ink-seg-id') === segmentId,
      );
      if (segEl && segEl.isConnected) {
        flashElement(record, segEl, 'ink-stage-seg--flash');
        return true;
      }
      return false;
    }
    if (record.hostHandle && !record.hostHandle.host.hidden && record.hostHandle.host.isConnected) {
      record.hostHandle.host.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return true;
    }
    if (!record.slot.active && record.mesEl.isConnected) {
      record.mesEl.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return true;
    }
    return false;
  }

  function focusFallbackOnRecord(record: FloorRecord): void {
    if (record.hostHandle && !record.hostHandle.host.hidden && record.hostHandle.host.isConnected) {
      record.hostHandle.host.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      return;
    }
    record.mesEl.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }

  function tryConsumePendingLocate(): boolean {
    const req = pendingLocate;
    if (!req) return false;
    if (req.source === 'request' && floorStageState.locateRequest?.seq === req.seq) {
      req.messageId = floorStageState.locateRequest.messageId;
      req.swipeId = floorStageState.locateRequest.swipeId;
    }
    if (Date.now() > req.expiresAt || !isPendingLocateValidInChat(req)) {
      clearPendingLocate();
      return false;
    }

    const record = floorRecords.get(req.messageId);
    if (
      !record ||
      record.chatId !== req.chatId ||
      record.swipeId !== req.swipeId ||
      !record.mesEl.isConnected
    ) {
      // Keep pendingLocate alive for next hydrateMessage after DOM rebuild
      pinnedLocateMessageId = req.messageId;
      return false;
    }

    pinnedLocateMessageId = record.messageId;
    if (settings.ttsEnabled !== false && record.viewMode !== 'theater') {
      const targetKey = floorStageKey(record.chatId, record.message, record.swipeId);
      theaterRestores.delete(targetKey);
      if (annotationPinnedMessageId === record.messageId) {
        annotationTransitionSeq += 1;
        setActiveAnnotationTransition(null);
        annotationPinnedMessageId = null;
      }
      if (
        annotationSession.active &&
        annotationSession.messageId === record.messageId &&
        annotationSession.chatId === record.chatId &&
        annotationSession.swipeId === record.swipeId
      ) {
        exitAnnotationMode();
      }
      setFloorViewMode(record.chatId, record.message, record.swipeId, 'theater');
    }
    syncFloorRecord(record);
    syncHydrationWindow();
    const doc = record.mesEl.ownerDocument ?? activeDoc;
    if (doc) ensurePoolMounted(doc);

    if (focusSegmentOnRecord(record, req.segmentId)) {
      markLocateConsumed(req);
      return true;
    }

    const attemptAfterRender = (retriesLeft: number): void => {
      if (pendingLocate !== req) return;
      if (Date.now() > req.expiresAt || !isPendingLocateValidInChat(req)) {
        clearPendingLocate();
        return;
      }
      const live = floorRecords.get(req.messageId);
      if (
        !live ||
        live.chatId !== req.chatId ||
        live.swipeId !== req.swipeId ||
        !live.mesEl.isConnected
      ) {
        // Retain pendingLocate for subsequent hydrateMessage
        return;
      }
      if (focusSegmentOnRecord(live, req.segmentId)) {
        markLocateConsumed(req);
        return;
      }
      const theaterMounted = Boolean(
        live.hostHandle?.shadowRoot?.querySelector('[data-ink-stage-theater]'),
      );
      if (!live.slot.active || theaterMounted) {
        // Theater finished rendering (or floor yielded to raw), segment unavailable -> fallback scroll & consume
        focusFallbackOnRecord(live);
        markLocateConsumed(req);
        return;
      }
      if (retriesLeft > 0) {
        void nextTick(() => attemptAfterRender(retriesLeft - 1));
      }
    };

    void nextTick(() => attemptAfterRender(1));
    return true;
  }

  function locateSegment(
    chatId: string,
    messageId: number,
    swipeId: string,
    segmentId: string | null,
  ): boolean {
    const target = { chatId, messageId, swipeId };
    if (!isPendingLocateValidInChat(target)) {
      return false;
    }
    const seq = ++directLocateSeq;
    schedulePendingLocate('direct', seq, chatId, messageId, swipeId, segmentId);
    return tryConsumePendingLocate();
  }

  function disposeMessage(messageId: number, options?: DisposeMessageOptions): void {
    const record = floorRecords.get(messageId);
    if (!record) {
      if (activeChatId !== null) {
        closeLightboxIfMatches({ chatId: activeChatId, messageId });
      }
      return;
    }

    const key = floorStageKey(record.chatId, record.message, record.swipeId);
    const keepTheaterRestore =
      (annotationSession.active &&
        annotationSession.messageId === messageId &&
        annotationSession.chatId === record.chatId &&
        annotationSession.swipeId === record.swipeId) ||
      annotationPinnedMessageId === messageId;
    if (!keepTheaterRestore) {
      theaterRestores.delete(key);
    }

    const keepLocatePin =
      pendingLocate !== null &&
      pendingLocate.messageId === messageId &&
      isPendingLocateValidInChat(pendingLocate);
    if (pinnedLocateMessageId === messageId && !keepLocatePin) {
      pinnedLocateMessageId = null;
    }
    if (record.flashTimer !== null) {
      clearTimeout(record.flashTimer);
      record.flashTimer = null;
    }

    closeLightboxIfMatches({
      chatId: record.chatId,
      messageId: record.messageId,
      swipeId: record.swipeId,
    });

    const mesText = record.mesEl.querySelector<HTMLElement>('.mes_text');
    if (mesText && mesText !== record.mesEl && mesText.classList.contains('ink-floor-underlying--hidden')) {
      mesText.classList.remove('ink-floor-underlying--hidden');
    }
    removeMessageActionButtons(record.mesEl);

    record.slot.active = false;
    record.slot.hydrated = false;
    const slotIdx = stageSlots.findIndex((s) => s.mountKey === record.slot.mountKey);
    if (slotIdx >= 0) {
      stageSlots.splice(slotIdx, 1);
    }

    if (record.hostHandle) {
      intersectionObserver?.unobserve(record.hostHandle.host);
      record.hostHandle.dispose();
      record.hostHandle.host.remove();
      record.hostHandle = null;
    }

    floorRecords.delete(messageId);
    if (floorRecords.size === 0) {
      teardownIntersectionObserver();
      teardownPool();
      if (theaterRestores.size === 0 && pendingLocate === null && !annotationSession.active) {
        stopAllWatchers();
      }
    } else if (!options?.deferWindowSync) {
      syncHydrationWindow();
      syncScrollInputGuard();
    }
  }

  function disposeAll(): void {
    annotationTransitionSeq += 1;
    setActiveAnnotationTransition(null);
    annotationPinnedMessageId = null;
    clearPendingLocate();
    if (floorStageState.locateRequest) {
      lastConsumedLocateSeq = Math.max(lastConsumedLocateSeq, floorStageState.locateRequest.seq);
    }
    for (const id of [...floorRecords.keys()]) {
      disposeMessage(id, { deferWindowSync: true });
    }
    floorRecords.clear();
    stageSlots.splice(0, stageSlots.length);
    stopAllWatchers();
    teardownIntersectionObserver();
    teardownPool();
    closeLightboxIfMatches({});
    theaterRestores.clear();
    streamingMessageId = null;
    pinnedLocateMessageId = null;
    activeChatId = null;
    activeDoc = null;
  }

  return {
    hydrateMessage,
    flushHydrationWindow,
    isStagePendingRender,
    isAnnotationTransitioning,
    cancelAnnotationTransition,
    setStreamingMessageId,
    enterAnnotation,
    scrollToAnnotation,
    locateSegment,
    disposeMessage,
    disposeAll,
  };
}
