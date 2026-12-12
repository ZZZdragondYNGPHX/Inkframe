import { computed, createApp, defineComponent, h, reactive, type App } from 'vue';
import type {
  AnnotationTargetKey,
  CritiqueFinding,
  PromptDraft,
  SentenceAnnotation,
  ShotSpec,
  VisualState,
} from '../core/types';
import { resolveAnchor } from '../core/anchor';
import { mergeCharacterCards } from '../core/charExpand';
import { resolveVisibleAnchor } from '../core/continuity';
import { extractBlockAwareDomText } from '../core/domText';
import { cleanMessageText } from '../core/textCleaner';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  branchImpacts,
  getVisualStateForMessage,
  isContinuityEnabled,
} from '../state/pipeline';
import type { FloorActionHandlers } from '../state/pipelineContract';
import { runtimeEntries, runtimeKey } from '../state/runtime';
import { chatSettings, settings } from '../state/settings';
import { useToast } from '../ui/components';
import { createShadowHost, ensureHostStyles, type ShadowHostHandle } from '../ui/shadow';
import { ensureMessageActionButtons } from './actionButton';
import IllustrationCard, { type SemanticDriftInfo } from './IllustrationCard.vue';
import {
  closeLightboxIfMatches,
  lightboxState,
  syncLightboxAnnotation,
} from './lightboxState';

export interface FloorHydrator {
  hydrateMessage(mesEl: HTMLElement, chatId: string, messageId: number, message: STMessage): void;
  scrollToAnnotation(annotationId: string): boolean;
  disposeMessage(messageId: number): void;
  disposeAll(): void;
}

interface ReactiveCardState {
  annotation: SentenceAnnotation;
  isOrphaned: boolean;
  driftInfo: SemanticDriftInfo | null;
  previousShot?: ShotSpec;
  critiqueBusy: boolean;
  cutOffset: number;
  previewOpen: boolean;
  ledgerRevision: number;
  chatId: string;
  messageId: number;
  swipeId: string;
}

interface MountedCardRecord {
  annotationId: string;
  hostHandle: ShadowHostHandle;
  app: App<Element>;
  state: ReactiveCardState;
  flashTimer: ReturnType<typeof setTimeout> | null;
}

interface MessageMountEntry {
  chatId: string;
  messageId: number;
  swipeId: string;
  mesEl: HTMLElement;
  cards: Map<string, MountedCardRecord>;
}

const PARAGRAPH_BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'BLOCKQUOTE',
  'PRE',
  'UL',
  'OL',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'SECTION',
  'ARTICLE',
  'TABLE',
  'FIGURE',
]);

function cloneShot(shot: ShotSpec): ShotSpec {
  return {
    ...shot,
    subjects: shot.subjects.map((subject) => ({ ...subject })),
    references: shot.references.map((ref) => ({ ...ref })),
  };
}

function cloneAnnotation(ann: SentenceAnnotation): SentenceAnnotation {
  return {
    ...ann,
    anchor: {
      ...ann.anchor,
      ...(ann.anchor.semanticUnits
        ? {
            semanticUnits: ann.anchor.semanticUnits.map((unit) => ({
              ...unit,
              ...(unit.aliases ? { aliases: [...unit.aliases] } : {}),
            })),
          }
        : {}),
    },
    draft: {
      ...ann.draft,
      characters: ann.draft.characters.map((slot) => ({ ...slot })),
      ...(ann.draft.shot ? { shot: cloneShot(ann.draft.shot) } : {}),
    },
    candidates: ann.candidates.map((candidate) => ({
      ...candidate,
      ...(candidate.quoteSnapshot !== undefined ? { quoteSnapshot: candidate.quoteSnapshot } : {}),
      finalPromptSnapshot: {
        ...candidate.finalPromptSnapshot,
        charCaptions: candidate.finalPromptSnapshot.charCaptions?.map((cap) => ({
          ...cap,
          ...(cap.center ? { center: { ...cap.center } } : {}),
        })),
      },
      ...(candidate.paramsSnapshot
        ? {
            paramsSnapshot: {
              ...candidate.paramsSnapshot,
              ...(candidate.paramsSnapshot.naiParams
                ? { naiParams: { ...candidate.paramsSnapshot.naiParams } }
                : {}),
              ...(candidate.paramsSnapshot.openaiParams
                ? { openaiParams: { ...candidate.paramsSnapshot.openaiParams } }
                : {}),
            },
          }
        : {}),
      ...(candidate.lineage
        ? {
            lineage: {
              ...candidate.lineage,
              ...(candidate.lineage.usedFacts
                ? { usedFacts: candidate.lineage.usedFacts.map((fact) => ({ ...fact })) }
                : {}),
              ...(candidate.lineage.referencePaths
                ? { referencePaths: [...candidate.lineage.referencePaths] }
                : {}),
            },
          }
        : {}),
      ...(candidate.critique
        ? {
            critique: {
              ...candidate.critique,
              findings: candidate.critique.findings.map((finding) => ({ ...finding })),
            },
          }
        : {}),
    })),
  };
}

function getParagraphBlocks(mesText: HTMLElement): HTMLElement[] {
  const blocks: HTMLElement[] = [];
  for (const child of Array.from(mesText.children)) {
    if (!(child instanceof HTMLElement)) continue;
    if (child.hasAttribute('data-inkframe-ignore')) continue;
    if (PARAGRAPH_BLOCK_TAGS.has(child.tagName.toUpperCase())) {
      blocks.push(child);
    }
  }
  return blocks;
}

function placeAfter(parent: HTMLElement, anchor: ChildNode, node: HTMLElement): void {
  if (node.parentNode === parent && node.previousSibling === anchor) {
    return;
  }
  parent.insertBefore(node, anchor.nextSibling);
}

function placeBefore(parent: HTMLElement, reference: ChildNode | null, node: HTMLElement): void {
  if (node.parentNode === parent && node.nextSibling === reference) {
    return;
  }
  parent.insertBefore(node, reference);
}

function findDirectOrphanedZone(container: HTMLElement): HTMLElement | null {
  for (const child of Array.from(container.children)) {
    if (
      child instanceof HTMLElement &&
      child.classList.contains('ink-orphaned-zone') &&
      child.getAttribute('data-inkframe-ignore') === 'true'
    ) {
      return child;
    }
  }
  return null;
}

function removeOrphanedZone(container: HTMLElement | null | undefined): void {
  if (!container) return;
  findDirectOrphanedZone(container)?.remove();
}

function removeStrayCardHosts(container: HTMLElement, ownedHosts: Set<HTMLElement>): void {
  const existingHosts = container.querySelectorAll<HTMLElement>('[data-inkframe-card-id]');
  for (const host of existingHosts) {
    if (!ownedHosts.has(host)) {
      host.remove();
    }
  }
}

export function createFloorHydrator(handlers: FloorActionHandlers): FloorHydrator {
  const messageEntries = new Map<number, MessageMountEntry>();
  const toast = useToast();
  let activeChatId: string | null = null;
  const reportAsyncError = (error: unknown): void => {
    toast.error(error instanceof Error ? error.message : String(error));
  };

  function unmountCard(record: MountedCardRecord): void {
    if (record.flashTimer !== null) {
      clearTimeout(record.flashTimer);
      record.flashTimer = null;
    }
    record.app.unmount();
    record.hostHandle.dispose();
    record.hostHandle.host.remove();
  }

  function teardownMessageCards(entry: MessageMountEntry): void {
    for (const record of entry.cards.values()) {
      unmountCard(record);
    }
    entry.cards.clear();
    const mesText = entry.mesEl.querySelector<HTMLElement>('.mes_text') ?? entry.mesEl;
    removeOrphanedZone(mesText);
    messageEntries.delete(entry.messageId);
  }

  function disposeMessage(messageId: number): void {
    const entry = messageEntries.get(messageId);
    if (!entry) {
      if (activeChatId !== null) {
        closeLightboxIfMatches({ chatId: activeChatId, messageId });
      }
      return;
    }
    closeLightboxIfMatches({
      chatId: entry.chatId,
      messageId: entry.messageId,
      swipeId: entry.swipeId,
    });
    teardownMessageCards(entry);
  }

  function disposeAll(): void {
    for (const messageId of [...messageEntries.keys()]) {
      disposeMessage(messageId);
    }
    closeLightboxIfMatches({});
    activeChatId = null;
  }

  function mountCard(
    doc: Document,
    chatId: string,
    messageId: number,
    swipeId: string,
    annotation: SentenceAnnotation,
    isOrphaned: boolean,
    driftInfo: SemanticDriftInfo | null,
    cutOffset: number,
    previousShot?: ShotSpec,
  ): MountedCardRecord {
    const hostHandle = createShadowHost({
      className: 'ink-card-host',
      env: { doc, win: doc.defaultView ?? undefined },
    });
    hostHandle.host.setAttribute('data-inkframe-ignore', 'true');
    hostHandle.host.setAttribute('data-inkframe-card-id', annotation.id);

    const cardState = reactive<ReactiveCardState>({
      annotation: cloneAnnotation(annotation),
      isOrphaned,
      driftInfo,
      previousShot: previousShot ? cloneShot(previousShot) : undefined,
      critiqueBusy: false,
      cutOffset,
      previewOpen: false,
      ledgerRevision: 0,
      chatId,
      messageId,
      swipeId,
    });

    const CardWrapper = defineComponent({
      name: 'InkframeFloorCardWrapper',
      setup() {
        const cardLedgerState = computed<VisualState | undefined>(() => {
          void cardState.ledgerRevision;
          void cardState.cutOffset;
          void branchImpacts.size;
          void settings.continuityEnabled;
          void chatSettings.continuityOverride;
          void settings.globalCharacters;
          void chatSettings.characters;
          if (!cardState.previewOpen || !isContinuityEnabled()) return undefined;
          return getVisualStateForMessage(
            cardState.messageId,
            cardState.cutOffset,
            cardState.annotation.id,
          );
        });

        const runCritiqueLocked = <T>(
          task: () => T | Promise<T>,
          onSuccess?: (result: T) => void,
        ): void => {
          if (cardState.critiqueBusy) return;
          cardState.critiqueBusy = true;
          let promise: Promise<T>;
          try {
            promise = Promise.resolve(task());
          } catch (error) {
            cardState.critiqueBusy = false;
            reportAsyncError(error);
            return;
          }
          void promise
            .then((result) => {
              onSuccess?.(result);
            })
            .catch(reportAsyncError)
            .finally(() => {
              cardState.critiqueBusy = false;
            });
        };

        return () => {
          const key = runtimeKey({
            chatId: cardState.chatId,
            messageId: cardState.messageId,
            swipeId: cardState.swipeId,
            annotationId: cardState.annotation.id,
          });
          const activeProfile =
            settings.profiles.find((p) => p.id === cardState.annotation.draft.profileId) ??
            settings.profiles[0];
          const activeConnection = activeProfile
            ? settings.imageConnections.find(
                (conn) =>
                  conn.id === activeProfile.connectionId &&
                  conn.type === activeProfile.backendType,
              )
            : undefined;
          const impact = branchImpacts.get(cardState.annotation.id) ?? null;

          return h(IllustrationCard, {
            annotation: cardState.annotation,
            runtime: runtimeEntries.get(key),
            isOrphaned: cardState.isOrphaned,
            driftInfo: cardState.driftInfo,
            impact,
            previousShot: cardState.previousShot,
            ledgerState: cardLedgerState.value,
            connection: activeConnection,
            critiqueBusy: cardState.critiqueBusy,
            profiles: settings.profiles,
            stylePresets: settings.stylePresets,
            globalCharacters: settings.globalCharacters,
            chatCharacters: chatSettings.characters,
            onPreviewChange: (open: boolean) => {
              cardState.previewOpen = open;
            },
            onGenerate: (options?: { retrySave?: boolean }) => {
              void Promise.resolve(
                handlers.onGenerateImage(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                  options,
                ),
              ).catch(reportAsyncError);
            },
            onRerunPrompt: (options?: { retrySave?: boolean }) => {
              void Promise.resolve(
                handlers.onRerunPrompt(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                  options,
                ),
              ).catch(reportAsyncError);
            },
            onSyncAndRerun: () => {
              const fn = handlers.onSyncAndRerunPrompt;
              if (!fn) return;
              const currentEntry = messageEntries.get(cardState.messageId);
              const domText = currentEntry
                ? extractBlockAwareDomText(
                    currentEntry.mesEl.querySelector<HTMLElement>('.mes_text') ?? currentEntry.mesEl,
                  ).text
                : undefined;
              void Promise.resolve(
                fn(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                  domText !== undefined ? { domText } : undefined,
                ),
              ).catch(reportAsyncError);
            },
            onDismissDrift: () => {
              const fn = handlers.onDismissDrift;
              if (!fn) return;
              const currentEntry = messageEntries.get(cardState.messageId);
              const domText = currentEntry
                ? extractBlockAwareDomText(
                    currentEntry.mesEl.querySelector<HTMLElement>('.mes_text') ?? currentEntry.mesEl,
                  ).text
                : undefined;
              void Promise.resolve(
                fn(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                  domText !== undefined ? { domText } : undefined,
                ),
              ).catch(reportAsyncError);
            },
            onCancel: () => {
              handlers.onCancelTask(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
              );
            },
            onUpdateDraft: (patch: Partial<PromptDraft>) => {
              void Promise.resolve(
                handlers.onUpdateDraft(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                  patch,
                ),
              ).catch(reportAsyncError);
            },
            onDelete: () => {
              closeLightboxIfMatches({
                chatId: cardState.chatId,
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                annotationId: cardState.annotation.id,
              });
              void Promise.resolve(
                handlers.onDeleteAnnotation(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                ),
              ).catch(reportAsyncError);
            },
            onSelectCandidate: (candidateId: string | null) => {
              void Promise.resolve(
                handlers.onSelectCandidate(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.annotation.id,
                  candidateId,
                ),
              ).catch(reportAsyncError);
            },
            onOpenLightbox: (candidateId?: string | null) => {
              const target: AnnotationTargetKey = {
                chatId: cardState.chatId,
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                annotationId: cardState.annotation.id,
              };
              const wasOpen = lightboxState.open;
              const prevAnnotation = lightboxState.annotation;
              (
                handlers.onOpenLightbox as (
                  annotation: SentenceAnnotation,
                  candidateId?: string | null,
                  target?: AnnotationTargetKey,
                ) => void
              )(cardState.annotation, candidateId, target);
              if (
                lightboxState.open &&
                lightboxState.target === null &&
                (!wasOpen || lightboxState.annotation !== prevAnnotation) &&
                lightboxState.annotation?.id === target.annotationId
              ) {
                lightboxState.target = target;
              }
            },
            onRunVisionCritique: (candidateId: string) => {
              const fn = handlers.onRunVisionCritique;
              if (!fn) return;
              runCritiqueLocked(() =>
                fn(cardState.messageId, cardState.swipeId, cardState.annotation.id, candidateId),
              );
            },
            onSaveManualCritique: (candidateId: string, findings: CritiqueFinding[]) => {
              const fn = handlers.onSaveManualCritique;
              if (!fn) return;
              runCritiqueLocked(
                () =>
                  fn(
                    cardState.messageId,
                    cardState.swipeId,
                    cardState.annotation.id,
                    candidateId,
                    findings,
                  ),
                () => {
                  toast.success('已保存质检核查');
                },
              );
            },
            onApplyCritiqueRepair: (candidateId: string, options: { useBaseImage: boolean }) => {
              const fn = handlers.onApplyCritiqueRepair;
              if (!fn) return;
              runCritiqueLocked(
                () =>
                  fn(
                    cardState.messageId,
                    cardState.swipeId,
                    cardState.annotation.id,
                    candidateId,
                    options,
                  ),
                (result) => {
                  if (result?.summary) {
                    toast.success(`已写入修复草稿：${result.summary}`);
                  }
                },
              );
            },
            onSaveAndApplyCritiqueRepair: (
              candidateId: string,
              findings: CritiqueFinding[],
              options: { useBaseImage: boolean },
            ) => {
              const fn = handlers.onSaveAndApplyCritiqueRepair;
              if (fn) {
                runCritiqueLocked(
                  () =>
                    fn(
                      cardState.messageId,
                      cardState.swipeId,
                      cardState.annotation.id,
                      candidateId,
                      findings,
                      options,
                    ),
                  (result) => {
                    if (result?.summary) {
                      toast.success(`已写入修复草稿：${result.summary}`);
                    }
                  },
                );
                return;
              }
              const saveFn = handlers.onSaveManualCritique;
              const repairFn = handlers.onApplyCritiqueRepair;
              if (!saveFn || !repairFn) return;
              runCritiqueLocked(
                () =>
                  Promise.resolve(
                    saveFn(
                      cardState.messageId,
                      cardState.swipeId,
                      cardState.annotation.id,
                      candidateId,
                      findings,
                    ),
                  ).then(() =>
                    repairFn(
                      cardState.messageId,
                      cardState.swipeId,
                      cardState.annotation.id,
                      candidateId,
                      options,
                    ),
                  ),
                (result) => {
                  if (result?.summary) {
                    toast.success(`已写入修复草稿：${result.summary}`);
                  }
                },
              );
            },
            onSetSceneAnchor: (imagePath: string) => {
              const fn = handlers.onSetSceneAnchor;
              if (!fn) return;
              void Promise.resolve(fn(cardState.messageId, cardState.swipeId, imagePath))
                .then(() => {
                  toast.success('已设为本场基准图');
                })
                .catch(reportAsyncError);
            },
            onStartEditCandidate: (candidateId: string) => {
              const fn = handlers.onStartEditFromCandidate;
              if (!fn) return;
              void Promise.resolve(
                fn(cardState.messageId, cardState.swipeId, cardState.annotation.id, candidateId),
              ).catch(reportAsyncError);
            },
            onOpenStoryboard: (candidateId?: string) => {
              handlers.onOpenStoryboard?.({
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                annotationId: cardState.annotation.id,
                candidateId,
              });
            },
            onOpenContinuity: () => {
              handlers.onOpenContinuity?.(cardState.messageId);
            },
            onJumpToMessage: (targetMessageId: number) => {
              handlers.onJumpToMessage?.(targetMessageId);
            },
          });
        };
      },
    });

    const app = createApp(CardWrapper);
    app.mount(hostHandle.mountTarget);

    return {
      annotationId: annotation.id,
      hostHandle,
      app,
      state: cardState,
      flashTimer: null,
    };
  }

  function hydrateMessage(
    mesEl: HTMLElement,
    chatId: string,
    messageId: number,
    message: STMessage,
  ): void {
    const doc = mesEl.ownerDocument ?? document;
    ensureHostStyles(doc);

    ensureMessageActionButtons(mesEl, messageId, {
      onAnnotate: (id, el) => handlers.onEnterAnnotation(id, el),
      onAutoSelect: (id) => {
        void Promise.resolve(handlers.onAutoSelectMessage(id)).catch(reportAsyncError);
      },
    });

    if (activeChatId !== null && activeChatId !== chatId) {
      disposeAll();
    }
    activeChatId = chatId;

    const swipeId = getSwipeId(message);
    const bucket = getMessageBucket(message, swipeId);
    const mesText = mesEl.querySelector<HTMLElement>('.mes_text') ?? mesEl;

    const existingEntry = messageEntries.get(messageId);
    if (existingEntry) {
      if (existingEntry.chatId !== chatId || existingEntry.swipeId !== swipeId) {
        disposeMessage(messageId);
      } else if (existingEntry.mesEl !== mesEl) {
        teardownMessageCards(existingEntry);
      }
    }

    if (!bucket || bucket.annotations.length === 0) {
      disposeMessage(messageId);
      closeLightboxIfMatches({ chatId, messageId, swipeId });
      removeOrphanedZone(mesText);
      removeStrayCardHosts(mesText, new Set());
      return;
    }

    let entry = messageEntries.get(messageId);
    if (!entry) {
      entry = {
        chatId,
        messageId,
        swipeId,
        mesEl,
        cards: new Map(),
      };
      messageEntries.set(messageId, entry);
    }

    const desiredIds = new Set(bucket.annotations.map((ann) => ann.id));
    for (const [id, record] of [...entry.cards.entries()]) {
      if (!desiredIds.has(id)) {
        unmountCard(record);
        entry.cards.delete(id);
        closeLightboxIfMatches({
          chatId: entry.chatId,
          messageId: entry.messageId,
          swipeId: entry.swipeId,
          annotationId: id,
        });
      }
    }
    if (
      lightboxState.open &&
      lightboxState.target &&
      lightboxState.target.chatId === chatId &&
      lightboxState.target.messageId === messageId &&
      lightboxState.target.swipeId === swipeId &&
      !desiredIds.has(lightboxState.target.annotationId)
    ) {
      closeLightboxIfMatches(lightboxState.target);
    }

    const blocks = getParagraphBlocks(mesText);
    const domText = extractBlockAwareDomText(mesText).text;
    const rawText = message.mes ?? '';
    const characters = mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
    const byBlock = new Map<
      number,
      Array<{ annotation: SentenceAnnotation; start: number; driftInfo: SemanticDriftInfo | null }>
    >();
    const fallbackAnchored: Array<{
      annotation: SentenceAnnotation;
      start: number;
      driftInfo: SemanticDriftInfo | null;
    }> = [];
    const orphanedItems: SentenceAnnotation[] = [];

    for (const annotation of bucket.annotations) {
      let resolution = resolveAnchor(domText, annotation.anchor, { characters });
      if (resolution.status === 'orphaned' && rawText !== domText) {
        resolution = resolveAnchor(rawText, annotation.anchor, { characters });
      }
      if (resolution.status === 'orphaned') {
        orphanedItems.push(annotation);
      } else {
        const driftInfo: SemanticDriftInfo | null =
          resolution.semanticStatus === 'drifted' && !resolution.driftDismissed
            ? {
                matchedText: resolution.matchedText,
                retentionScore: resolution.retentionScore,
                driftedUnits: resolution.driftedUnits.map((unit) => ({
                  ...unit,
                  ...(unit.aliases ? { aliases: [...unit.aliases] } : {}),
                })),
              }
            : null;
        if (blocks.length > 0) {
          const blockIdx = Math.max(0, Math.min(resolution.paragraphIndex, blocks.length - 1));
          let list = byBlock.get(blockIdx);
          if (!list) {
            list = [];
            byBlock.set(blockIdx, list);
          }
          list.push({ annotation, start: resolution.start, driftInfo });
        } else {
          fallbackAnchored.push({ annotation, start: resolution.start, driftInfo });
        }
      }
    }

    const sortByStart = (
      a: { annotation: SentenceAnnotation; start: number },
      b: { annotation: SentenceAnnotation; start: number },
    ) => a.start - b.start || a.annotation.createdAt - b.annotation.createdAt;

    for (const list of byBlock.values()) {
      list.sort(sortByStart);
    }
    fallbackAnchored.sort(sortByStart);

    // Precompute each annotation's preceding shot on this floor in reading order
    const previousShotById = new Map<string, ShotSpec | undefined>();
    let lastShot: ShotSpec | undefined = undefined;
    for (let blockIdx = 0; blockIdx < blocks.length; blockIdx += 1) {
      const items = byBlock.get(blockIdx);
      if (!items) continue;
      for (const item of items) {
        previousShotById.set(item.annotation.id, lastShot ? cloneShot(lastShot) : undefined);
        if (item.annotation.draft.shot) lastShot = item.annotation.draft.shot;
      }
    }
    for (const item of fallbackAnchored) {
      previousShotById.set(item.annotation.id, lastShot ? cloneShot(lastShot) : undefined);
      if (item.annotation.draft.shot) lastShot = item.annotation.draft.shot;
    }
    for (const annotation of orphanedItems) {
      previousShotById.set(annotation.id, lastShot ? cloneShot(lastShot) : undefined);
      if (annotation.draft.shot) lastShot = annotation.draft.shot;
    }

    const cleanForCut = cleanMessageText(rawText, settings.textCleaning);
    const computeCutOffset = (annotation: SentenceAnnotation): number => {
      const range = resolveVisibleAnchor(cleanForCut, annotation.anchor, characters);
      if (!range) return 0;
      const last = cleanForCut.sourceOffsets[range.end - 1];
      return last !== undefined && last >= 0 ? last + 1 : 0;
    };

    const ensureRecord = (
      annotation: SentenceAnnotation,
      isOrphaned: boolean,
      driftInfo: SemanticDriftInfo | null,
    ): MountedCardRecord => {
      const target: AnnotationTargetKey = {
        chatId,
        messageId,
        swipeId,
        annotationId: annotation.id,
      };
      syncLightboxAnnotation(target, cloneAnnotation(annotation));
      const previousShot = previousShotById.get(annotation.id);
      const cutOffset = computeCutOffset(annotation);

      const existing = entry!.cards.get(annotation.id);
      if (existing) {
        existing.state.annotation = cloneAnnotation(annotation);
        existing.state.isOrphaned = isOrphaned;
        existing.state.driftInfo = driftInfo;
        existing.state.previousShot = previousShot;
        existing.state.cutOffset = cutOffset;
        existing.state.ledgerRevision += 1;
        return existing;
      }
      const created = mountCard(
        doc,
        chatId,
        messageId,
        swipeId,
        annotation,
        isOrphaned,
        driftInfo,
        cutOffset,
        previousShot,
      );
      entry!.cards.set(annotation.id, created);
      return created;
    };

    // Place anchored cards directly beneath their resolved paragraph blocks
    for (let blockIdx = 0; blockIdx < blocks.length; blockIdx += 1) {
      const items = byBlock.get(blockIdx);
      if (!items || items.length === 0) continue;
      let cursor: ChildNode = blocks[blockIdx]!;
      for (const item of items) {
        const record = ensureRecord(item.annotation, false, item.driftInfo);
        placeAfter(mesText, cursor, record.hostHandle.host);
        cursor = record.hostHandle.host;
      }
    }

    // Manage bottom orphaned zone
    let orphanedZone = findDirectOrphanedZone(mesText);

    if (orphanedItems.length > 0) {
      if (!orphanedZone) {
        orphanedZone = doc.createElement('div');
        orphanedZone.className = 'ink-orphaned-zone';
        orphanedZone.setAttribute('data-inkframe-ignore', 'true');
        mesText.appendChild(orphanedZone);
      } else if (mesText.lastElementChild !== orphanedZone) {
        mesText.appendChild(orphanedZone);
      }
    } else if (orphanedZone) {
      orphanedZone.remove();
      orphanedZone = null;
    }

    // Place fallback anchored cards (when .mes_text has no block-level children)
    // Iterate in reverse so idempotent re-hydrates perform zero DOM moves.
    if (fallbackAnchored.length > 0) {
      let nextRef: ChildNode | null = orphanedZone;
      for (let i = fallbackAnchored.length - 1; i >= 0; i -= 1) {
        const item = fallbackAnchored[i]!;
        const record = ensureRecord(item.annotation, false, item.driftInfo);
        placeBefore(mesText, nextRef, record.hostHandle.host);
        nextRef = record.hostHandle.host;
      }
    }

    // Place orphaned cards inside .ink-orphaned-zone in stable order
    if (orphanedZone && orphanedItems.length > 0) {
      let prev: ChildNode | null = null;
      for (const annotation of orphanedItems) {
        const record = ensureRecord(annotation, true, null);
        if (prev === null) {
          if (
            record.hostHandle.host.parentNode !== orphanedZone ||
            orphanedZone.firstChild !== record.hostHandle.host
          ) {
            orphanedZone.insertBefore(record.hostHandle.host, orphanedZone.firstChild);
          }
        } else {
          placeAfter(orphanedZone, prev, record.hostHandle.host);
        }
        prev = record.hostHandle.host;
      }
    }

    const ownedHosts = new Set<HTMLElement>(
      Array.from(entry.cards.values(), (record) => record.hostHandle.host),
    );
    removeStrayCardHosts(mesText, ownedHosts);
  }

  function scrollToAnnotation(annotationId: string): boolean {
    for (const entry of messageEntries.values()) {
      const record = entry.cards.get(annotationId);
      if (!record) continue;

      const host = record.hostHandle.host;
      if (typeof host.scrollIntoView === 'function') {
        host.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      const cardEl = record.hostHandle.shadowRoot.querySelector<HTMLElement>('.ink-card');
      if (cardEl) {
        cardEl.classList.remove('ink-card--flash');
        cardEl.classList.add('ink-card--flash');
        if (record.flashTimer !== null) {
          clearTimeout(record.flashTimer);
        }
        record.flashTimer = setTimeout(() => {
          cardEl.classList.remove('ink-card--flash');
          record.flashTimer = null;
        }, 1200);
      }
      return true;
    }
    return false;
  }

  return {
    hydrateMessage,
    scrollToAnnotation,
    disposeMessage,
    disposeAll,
  };
}
