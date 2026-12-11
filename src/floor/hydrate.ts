import { createApp, defineComponent, h, reactive, type App } from 'vue';
import type { AnnotationTargetKey, PromptDraft, SentenceAnnotation } from '../core/types';
import { resolveAnchor } from '../core/anchor';
import { mergeCharacterCards } from '../core/charExpand';
import { extractBlockAwareDomText } from '../core/domText';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import type { FloorActionHandlers } from '../state/pipelineContract';
import { runtimeEntries, runtimeKey } from '../state/runtime';
import { chatSettings, settings } from '../state/settings';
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
    },
    candidates: ann.candidates.map((candidate) => ({
      ...candidate,
      finalPromptSnapshot: {
        ...candidate.finalPromptSnapshot,
        charCaptions: candidate.finalPromptSnapshot.charCaptions?.map((cap) => ({ ...cap })),
      },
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
  let activeChatId: string | null = null;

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
      chatId,
      messageId,
      swipeId,
    });

    const CardWrapper = defineComponent({
      name: 'InkframeFloorCardWrapper',
      setup() {
        return () => {
          const key = runtimeKey({
            chatId: cardState.chatId,
            messageId: cardState.messageId,
            swipeId: cardState.swipeId,
            annotationId: cardState.annotation.id,
          });
          return h(IllustrationCard, {
            annotation: cardState.annotation,
            runtime: runtimeEntries.get(key),
            isOrphaned: cardState.isOrphaned,
            driftInfo: cardState.driftInfo,
            profiles: settings.profiles,
            stylePresets: settings.stylePresets,
            globalCharacters: settings.globalCharacters,
            chatCharacters: chatSettings.characters,
            onGenerate: (options?: { retrySave?: boolean }) => {
              void handlers.onGenerateImage(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
                options,
              );
            },
            onRerunPrompt: (options?: { retrySave?: boolean }) => {
              void handlers.onRerunPrompt(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
                options,
              );
            },
            onSyncAndRerun: () => {
              const currentEntry = messageEntries.get(cardState.messageId);
              const domText = currentEntry
                ? extractBlockAwareDomText(
                    currentEntry.mesEl.querySelector<HTMLElement>('.mes_text') ?? currentEntry.mesEl,
                  ).text
                : undefined;
              void handlers.onSyncAndRerunPrompt?.(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
                domText !== undefined ? { domText } : undefined,
              );
            },
            onDismissDrift: () => {
              const currentEntry = messageEntries.get(cardState.messageId);
              const domText = currentEntry
                ? extractBlockAwareDomText(
                    currentEntry.mesEl.querySelector<HTMLElement>('.mes_text') ?? currentEntry.mesEl,
                  ).text
                : undefined;
              void handlers.onDismissDrift?.(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
                domText !== undefined ? { domText } : undefined,
              );
            },
            onCancel: () => {
              handlers.onCancelTask(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
              );
            },
            onUpdateDraft: (patch: Partial<PromptDraft>) => {
              void handlers.onUpdateDraft(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
                patch,
              );
            },
            onDelete: () => {
              closeLightboxIfMatches({
                chatId: cardState.chatId,
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                annotationId: cardState.annotation.id,
              });
              void handlers.onDeleteAnnotation(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
              );
            },
            onSelectCandidate: (candidateId: string | null) => {
              void handlers.onSelectCandidate(
                cardState.messageId,
                cardState.swipeId,
                cardState.annotation.id,
                candidateId,
              );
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
        void handlers.onAutoSelectMessage(id);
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

      const existing = entry!.cards.get(annotation.id);
      if (existing) {
        existing.state.annotation = cloneAnnotation(annotation);
        existing.state.isOrphaned = isOrphaned;
        existing.state.driftInfo = driftInfo;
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
