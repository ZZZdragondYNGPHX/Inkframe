import { createApp, defineComponent, h, reactive, watch, type App } from 'vue';
import type {
  AnnotationTargetKey,
  SentenceAnnotation,
  ShotSpec,
  StoryboardPage,
  TextAnchor,
  VoiceScript,
} from '../core/types';
import { audioPlayerState, pause, resume } from '../audio/player';
import { resolveAnchor } from '../core/anchor';
import { mergeCharacterCards } from '../core/charExpand';
import { extractBlockAwareDomText } from '../core/domText';
import { cleanMessageText } from '../core/textCleaner';
import { getMessageBucket, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  branchImpacts,
  cancelStoryboardGeneration,
  deleteStoryboardPageForMessage,
  generateMissingPanelsForStoryboard,
  generateNextMissingPanelForStoryboard,
  isComicPlanAnnotationId,
  storyboardBatchAnnotationId,
} from '../state/pipeline';
import type { FloorActionHandlers } from '../state/pipelineContract';
import { runtimeEntries, runtimeKey, type PendingComicPlanMeta } from '../state/runtime';
import { chatSettings, settings } from '../state/settings';
import {
  expandedVoiceFloors,
  isVoiceScriptStale,
  playMessageVoice,
  voiceRuntimeEntries,
} from '../state/voicePipeline';
import { useToast } from '../ui/components';
import { createShadowHost, ensureHostStyles, type ShadowHostHandle } from '../ui/shadow';
import type {
  IllustrationStudioAdvancedSection,
  IllustrationStudioTabId,
} from '../ui/studioState';
import {
  ensureMessageActionButtons,
  setVoiceButtonActive,
  setVoiceTheaterButtonActive,
} from './actionButton';
import ComicPageCard from './ComicPageCard.vue';
import IllustrationCard, { type SemanticDriftInfo } from './IllustrationCard.vue';
import VoiceTheaterCard from './VoiceTheaterCard.vue';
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

type ComicPlanningPhase = 'queued' | 'prompting' | 'saving' | null;

interface ReactiveComicCardState {
  planningMeta: PendingComicPlanMeta | null;
  planningPhase: ComicPlanningPhase;
  page: StoryboardPage | null;
  panelAnnotations: SentenceAnnotation[];
  chatId: string;
  messageId: number;
  swipeId: string;
}

interface MountedComicCardRecord {
  cardKey: string;
  hostHandle: ShadowHostHandle;
  app: App<Element>;
  state: ReactiveComicCardState;
  flashTimer: ReturnType<typeof setTimeout> | null;
}

interface MessageMountEntry {
  chatId: string;
  messageId: number;
  swipeId: string;
  mesEl: HTMLElement;
  cards: Map<string, MountedCardRecord>;
  comicCards: Map<string, MountedComicCardRecord>;
}

interface HydratedFloorRef {
  chatId: string;
  messageId: number;
  swipeId: string;
  mesEl: HTMLElement;
  message: STMessage;
}

interface ReactiveVoiceCardState {
  chatId: string;
  messageId: number;
  swipeId: string;
  script: VoiceScript | null;
  stale: boolean;
  expanded: boolean;
}

interface MountedVoiceCardRecord {
  chatId: string;
  messageId: number;
  swipeId: string;
  mesEl: HTMLElement;
  hostHandle: ShadowHostHandle;
  app: App<Element>;
  state: ReactiveVoiceCardState;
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

function cloneStoryboardPage(page: StoryboardPage): StoryboardPage {
  return {
    id: page.id,
    title: page.title,
    template: page.template,
    readingOrder: page.readingOrder,
    createdAt: page.createdAt,
    updatedAt: page.updatedAt,
    ...(page.profileId ? { profileId: page.profileId } : {}),
    ...(page.backendType ? { backendType: page.backendType } : {}),
    ...(page.sourceExcerpt !== undefined ? { sourceExcerpt: page.sourceExcerpt } : {}),
    ...(page.sourceSelections ? { sourceSelections: [...page.sourceSelections] } : {}),
    ...(page.sourceAnchors ? { sourceAnchors: page.sourceAnchors.map((a) => ({ ...a })) } : {}),
    ...(page.exportedPath ? { exportedPath: page.exportedPath } : {}),
    panels: page.panels.map((panel) => ({
      id: panel.id,
      ...(panel.annotationId ? { annotationId: panel.annotationId } : {}),
      ...(panel.candidateId ? { candidateId: panel.candidateId } : {}),
      ...(panel.imagePath ? { imagePath: panel.imagePath } : {}),
      ...(panel.imageSize ? { imageSize: { ...panel.imageSize } } : {}),
      ...(panel.quote ? { quote: panel.quote } : {}),
      crop: {
        cx: panel.crop.cx,
        cy: panel.crop.cy,
        zoom: panel.crop.zoom,
      },
      overlays: panel.overlays.map((overlay) => ({ ...overlay })),
    })),
  };
}

function cloneVoiceScript(script: VoiceScript): VoiceScript {
  return {
    ...script,
    segments: script.segments.map((segment) => ({
      ...segment,
      candidates: segment.candidates.map((candidate) => ({ ...candidate })),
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

function removeStrayCardHosts(
  container: HTMLElement,
  ownedHosts: Set<HTMLElement>,
  ownedComicHosts: Set<HTMLElement>,
  ownedVoiceHost: HTMLElement | null = null,
): void {
  const existingHosts = container.querySelectorAll<HTMLElement>('[data-inkframe-card-id]');
  for (const host of existingHosts) {
    if (!ownedHosts.has(host)) {
      host.remove();
    }
  }
  const existingComicHosts = container.querySelectorAll<HTMLElement>('[data-inkframe-comic-card-id]');
  for (const host of existingComicHosts) {
    if (!ownedComicHosts.has(host)) {
      host.remove();
    }
  }
  const existingVoiceHosts = container.querySelectorAll<HTMLElement>('[data-inkframe-voice-card-id]');
  for (const host of existingVoiceHosts) {
    if (host !== ownedVoiceHost) {
      host.remove();
    }
  }
}

function toComicPlanningPhase(
  entry: ReturnType<typeof runtimeEntries.get>,
): ComicPlanningPhase {
  if (!entry || entry.phase === 'error') return null;
  if (entry.phase === 'saving') return 'saving';
  if (entry.phase === 'queued') return 'queued';
  return 'prompting';
}

export function createFloorHydrator(handlers: FloorActionHandlers): FloorHydrator {
  const messageEntries = new Map<number, MessageMountEntry>();
  const hydratedFloors = new Map<number, HydratedFloorRef>();
  const voiceCards = new Map<number, MountedVoiceCardRecord>();
  const toast = useToast();
  let activeChatId: string | null = null;
  let stopVoiceWatch: (() => void) | null = null;
  const reportAsyncError = (error: unknown): void => {
    toast.error(error instanceof Error ? error.message : String(error));
  };

  function unmountVoiceCard(messageId: number): void {
    const record = voiceCards.get(messageId);
    if (!record) return;
    record.app.unmount();
    record.hostHandle.dispose();
    record.hostHandle.host.remove();
    voiceCards.delete(messageId);
  }

  function hasActiveVoiceRuntime(chatId: string, messageId: number, swipeId: string): boolean {
    for (const entry of voiceRuntimeEntries.values()) {
      if (
        entry.chatId === chatId &&
        entry.messageId === messageId &&
        entry.swipeId === swipeId
      ) {
        return true;
      }
    }
    return false;
  }

  function isFloorActiveInPlayer(chatId: string, messageId: number, swipeId: string): boolean {
    return (
      audioPlayerState.status !== 'idle' &&
      audioPlayerState.chatId === chatId &&
      audioPlayerState.messageId === messageId &&
      audioPlayerState.swipeId === swipeId
    );
  }

  function shouldShowVoiceCard(
    chatId: string,
    messageId: number,
    swipeId: string,
    script: VoiceScript | null,
  ): boolean {
    if (settings.ttsEnabled === false) return false;
    return Boolean(
      script ||
        expandedVoiceFloors.has(messageId) ||
        hasActiveVoiceRuntime(chatId, messageId, swipeId) ||
        isFloorActiveInPlayer(chatId, messageId, swipeId),
    );
  }

  function mountVoiceCard(
    floor: HydratedFloorRef,
    script: VoiceScript | null,
    stale: boolean,
    expanded: boolean,
  ): MountedVoiceCardRecord {
    const doc = floor.mesEl.ownerDocument ?? document;
    const hostHandle = createShadowHost({
      className: 'ink-card-host ink-voice-card-host',
      env: { doc, win: doc.defaultView ?? undefined },
    });
    hostHandle.host.setAttribute('data-inkframe-ignore', 'true');
    hostHandle.host.setAttribute('data-inkframe-voice-card-id', String(floor.messageId));

    const voiceState = reactive<ReactiveVoiceCardState>({
      chatId: floor.chatId,
      messageId: floor.messageId,
      swipeId: floor.swipeId,
      script: script ? cloneVoiceScript(script) : null,
      stale,
      expanded,
    });

    const VoiceCardWrapper = defineComponent({
      name: 'InkframeFloorVoiceCardWrapper',
      setup() {
        return () =>
          h(VoiceTheaterCard, {
            chatId: voiceState.chatId,
            messageId: voiceState.messageId,
            swipeId: voiceState.swipeId,
            script: voiceState.script,
            stale: voiceState.stale,
            expanded: voiceState.expanded,
            readingMode:
              chatSettings.ttsReadingModeOverride ?? settings.ttsReadingMode ?? 'audiobook',
            scriptMode: chatSettings.ttsScriptModeOverride ?? settings.ttsScriptMode ?? 'rule',
            onToggleExpand: () => {
              if (expandedVoiceFloors.has(voiceState.messageId)) {
                expandedVoiceFloors.delete(voiceState.messageId);
              } else {
                expandedVoiceFloors.add(voiceState.messageId);
              }
              const currentFloor = hydratedFloors.get(voiceState.messageId);
              if (currentFloor) {
                syncVoiceForFloor(currentFloor);
              }
            },
          });
      },
    });

    const app = createApp(VoiceCardWrapper);
    app.mount(hostHandle.mountTarget);

    return {
      chatId: floor.chatId,
      messageId: floor.messageId,
      swipeId: floor.swipeId,
      mesEl: floor.mesEl,
      hostHandle,
      app,
      state: voiceState,
    };
  }

  function syncActionButtonsForFloor(floor: HydratedFloorRef): void {
    const voiceEnabled = settings.ttsEnabled !== false;
    ensureMessageActionButtons(floor.mesEl, floor.messageId, {
      onAnnotateImage: (id, el) => {
        try {
          void Promise.resolve(
            handlers.onEnterAnnotation(id, el, { mode: 'illustration' }),
          ).catch(reportAsyncError);
        } catch (error) {
          reportAsyncError(error);
        }
      },
      onAnnotateComic: (id, el) => {
        try {
          void Promise.resolve(
            handlers.onEnterAnnotation(id, el, { mode: 'comic' }),
          ).catch(reportAsyncError);
        } catch (error) {
          reportAsyncError(error);
        }
      },
      ...(voiceEnabled
        ? {
            onPlayVoice: (id: number) => {
              const target = hydratedFloors.get(id) ?? floor;
              const active = isFloorActiveInPlayer(target.chatId, id, target.swipeId);
              if (active && audioPlayerState.status === 'playing') {
                pause();
                return;
              }
              if (active && audioPlayerState.status === 'paused') {
                void resume().catch(reportAsyncError);
                return;
              }
              void playMessageVoice(id).catch((error) => {
                if (!(error instanceof Error && error.name === 'AbortError')) {
                  reportAsyncError(error);
                }
              });
            },
            onToggleVoiceTheater: (id: number) => {
              if (expandedVoiceFloors.has(id)) {
                expandedVoiceFloors.delete(id);
              } else {
                expandedVoiceFloors.add(id);
              }
              const target = hydratedFloors.get(id);
              if (target) {
                syncVoiceForFloor(target);
              }
            },
          }
        : {}),
    });
  }

  function syncVoiceForFloor(floor: HydratedFloorRef): HTMLElement | null {
    const mesText = floor.mesEl.querySelector<HTMLElement>('.mes_text') ?? floor.mesEl;
    const bucket = getMessageBucket(floor.message, floor.swipeId);
    const script = bucket?.voice ?? null;

    const isPlayingActive =
      isFloorActiveInPlayer(floor.chatId, floor.messageId, floor.swipeId) &&
      audioPlayerState.status !== 'error';
    setVoiceButtonActive(floor.mesEl, isPlayingActive);
    setVoiceTheaterButtonActive(floor.mesEl, expandedVoiceFloors.has(floor.messageId));

    if (!shouldShowVoiceCard(floor.chatId, floor.messageId, floor.swipeId, script)) {
      unmountVoiceCard(floor.messageId);
      for (const stray of mesText.querySelectorAll<HTMLElement>('[data-inkframe-voice-card-id]')) {
        stray.remove();
      }
      return null;
    }

    const stale = script ? isVoiceScriptStale(floor.message, script) : false;
    const expanded = expandedVoiceFloors.has(floor.messageId);
    let record = voiceCards.get(floor.messageId);
    if (
      record &&
      (record.chatId !== floor.chatId ||
        record.swipeId !== floor.swipeId ||
        record.mesEl !== floor.mesEl)
    ) {
      unmountVoiceCard(floor.messageId);
      record = undefined;
    }

    if (record) {
      record.state.script = script ? cloneVoiceScript(script) : null;
      record.state.stale = stale;
      record.state.expanded = expanded;
    } else {
      record = mountVoiceCard(floor, script, stale, expanded);
      voiceCards.set(floor.messageId, record);
    }

    if (mesText.lastElementChild !== record.hostHandle.host) {
      mesText.appendChild(record.hostHandle.host);
    }
    return record.hostHandle.host;
  }

  function ensureVoiceWatcher(): void {
    if (stopVoiceWatch) return;
    stopVoiceWatch = watch(
      () => [
        audioPlayerState.status,
        audioPlayerState.chatId,
        audioPlayerState.messageId,
        audioPlayerState.swipeId,
        expandedVoiceFloors.size,
        [...expandedVoiceFloors].join(','),
        voiceRuntimeEntries.size,
        [...voiceRuntimeEntries.keys()].join(','),
        settings.ttsEnabled,
      ],
      () => {
        for (const floor of hydratedFloors.values()) {
          syncActionButtonsForFloor(floor);
          syncVoiceForFloor(floor);
        }
      },
      { flush: 'sync' },
    );
  }

  function maybeStopVoiceWatcher(): void {
    if (hydratedFloors.size === 0 && stopVoiceWatch) {
      stopVoiceWatch();
      stopVoiceWatch = null;
    }
  }

  function unmountCard(record: MountedCardRecord | MountedComicCardRecord): void {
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
    for (const record of entry.comicCards.values()) {
      unmountCard(record);
    }
    entry.comicCards.clear();
    const mesText = entry.mesEl.querySelector<HTMLElement>('.mes_text') ?? entry.mesEl;
    removeOrphanedZone(mesText);
    messageEntries.delete(entry.messageId);
  }

  function disposeMessage(messageId: number): void {
    unmountVoiceCard(messageId);
    hydratedFloors.delete(messageId);
    maybeStopVoiceWatcher();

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
    for (const messageId of [...new Set([...messageEntries.keys(), ...voiceCards.keys(), ...hydratedFloors.keys()])]) {
      disposeMessage(messageId);
    }
    hydratedFloors.clear();
    maybeStopVoiceWatcher();
    closeLightboxIfMatches({});
    activeChatId = null;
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
          const impact = branchImpacts.get(cardState.annotation.id) ?? null;

          return h(IllustrationCard, {
            annotation: cardState.annotation,
            runtime: runtimeEntries.get(key),
            isOrphaned: cardState.isOrphaned,
            driftInfo: cardState.driftInfo,
            impact,
            profiles: settings.profiles,
            stylePresets: settings.stylePresets,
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
              openAnnotationLightbox(
                cardState.annotation,
                {
                  chatId: cardState.chatId,
                  messageId: cardState.messageId,
                  swipeId: cardState.swipeId,
                  annotationId: cardState.annotation.id,
                },
                candidateId,
              );
            },
            onOpenStudio: (options?: {
              initialTab?: IllustrationStudioTabId;
              openSection?: IllustrationStudioAdvancedSection;
            }) => {
              handlers.onOpenIllustrationStudio?.({
                chatId: cardState.chatId,
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                annotationId: cardState.annotation.id,
                ...(options?.initialTab ? { initialTab: options.initialTab } : {}),
                ...(options?.openSection ? { openSection: options.openSection } : {}),
              });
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
              const openDirectorStudio = () => {
                handlers.onOpenIllustrationStudio?.({
                  chatId: cardState.chatId,
                  messageId: cardState.messageId,
                  swipeId: cardState.swipeId,
                  annotationId: cardState.annotation.id,
                  initialTab: 'advanced',
                  openSection: 'director',
                });
              };
              if (!fn) {
                openDirectorStudio();
                return;
              }
              void Promise.resolve(
                fn(cardState.messageId, cardState.swipeId, cardState.annotation.id, candidateId),
              )
                .then(() => {
                  openDirectorStudio();
                })
                .catch(reportAsyncError);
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

  function mountComicCard(
    doc: Document,
    cardKey: string,
    chatId: string,
    messageId: number,
    swipeId: string,
    planningMeta: PendingComicPlanMeta | null,
    planningPhase: ComicPlanningPhase,
    page: StoryboardPage | null,
    panelAnnotations: SentenceAnnotation[],
  ): MountedComicCardRecord {
    const hostHandle = createShadowHost({
      className: 'ink-card-host ink-comic-card-host',
      env: { doc, win: doc.defaultView ?? undefined },
    });
    hostHandle.host.setAttribute('data-inkframe-ignore', 'true');
    hostHandle.host.setAttribute('data-inkframe-comic-card-id', cardKey);

    const cardState = reactive<ReactiveComicCardState>({
      planningMeta: planningMeta ? { ...planningMeta } : null,
      planningPhase,
      page: page ? cloneStoryboardPage(page) : null,
      panelAnnotations: panelAnnotations.map(cloneAnnotation),
      chatId,
      messageId,
      swipeId,
    });

    const ComicCardWrapper = defineComponent({
      name: 'InkframeFloorComicCardWrapper',
      setup() {
        return () => {
          const panelRuntimes: Record<string, ReturnType<typeof runtimeEntries.get>> = {};
          for (const ann of cardState.panelAnnotations) {
            panelRuntimes[ann.id] = runtimeEntries.get(
              runtimeKey({
                chatId: cardState.chatId,
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                annotationId: ann.id,
              }),
            );
          }

          const liveComicEntry = cardState.planningMeta
            ? runtimeEntries.get(
                runtimeKey({
                  chatId: cardState.chatId,
                  messageId: cardState.messageId,
                  swipeId: cardState.swipeId,
                  annotationId: cardKey,
                }),
              )
            : undefined;
          const livePlanningPhase: ComicPlanningPhase = cardState.planningMeta
            ? toComicPlanningPhase(liveComicEntry) ?? cardState.planningPhase
            : null;

          const batchActive = Boolean(
            cardState.page &&
              runtimeEntries.has(
                runtimeKey({
                  chatId: cardState.chatId,
                  messageId: cardState.messageId,
                  swipeId: cardState.swipeId,
                  annotationId: storyboardBatchAnnotationId(cardState.page.id),
                }),
              ),
          );

          return h(ComicPageCard, {
            planningMeta: cardState.planningMeta,
            planningPhase: livePlanningPhase,
            page: cardState.page,
            panelAnnotations: cardState.panelAnnotations,
            panelRuntimes,
            batchActive,
            profiles: settings.profiles,
            stylePresets: settings.stylePresets,
            onCancelPlanning: () => {
              handlers.onCancelTask(cardState.messageId, cardState.swipeId, cardKey);
            },
            onOpenStudio: () => {
              if (!cardState.page) return;
              handlers.onOpenStoryboard?.({
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                pageId: cardState.page.id,
              });
            },
            onViewFullscreen: () => {
              if (!cardState.page) return;
              handlers.onOpenComicViewer?.({
                chatId: cardState.chatId,
                messageId: cardState.messageId,
                swipeId: cardState.swipeId,
                pageId: cardState.page.id,
              });
            },
            onOpenPanelLightbox: (annotationId: string, candidateId?: string | null) => {
              const ann = cardState.panelAnnotations.find((item) => item.id === annotationId);
              if (!ann) return;
              openAnnotationLightbox(
                cloneAnnotation(ann),
                {
                  chatId: cardState.chatId,
                  messageId: cardState.messageId,
                  swipeId: cardState.swipeId,
                  annotationId: ann.id,
                },
                candidateId,
              );
            },
            onGenerateNextPanel: () => {
              if (!cardState.page) return;
              void Promise.resolve(
                generateNextMissingPanelForStoryboard(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.page.id,
                ),
              ).catch(reportAsyncError);
            },
            onCancelStoryboard: () => {
              if (!cardState.page) return;
              cancelStoryboardGeneration(
                cardState.messageId,
                cardState.swipeId,
                cardState.page.id,
                { chatId: cardState.chatId },
              );
            },
            onGenerateMissing: () => {
              if (!cardState.page) return;
              void Promise.resolve(
                generateMissingPanelsForStoryboard(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.page.id,
                ),
              ).catch(reportAsyncError);
            },
            onDeletePage: () => {
              if (!cardState.page) return;
              void Promise.resolve(
                deleteStoryboardPageForMessage(
                  cardState.messageId,
                  cardState.swipeId,
                  cardState.page.id,
                  { chatId: cardState.chatId, deletePanels: true },
                ),
              ).catch(reportAsyncError);
            },
          });
        };
      },
    });

    const app = createApp(ComicCardWrapper);
    app.mount(hostHandle.mountTarget);

    return {
      cardKey,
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

    if (activeChatId !== null && activeChatId !== chatId) {
      disposeAll();
    }
    activeChatId = chatId;

    const swipeId = getSwipeId(message);
    const bucket = getMessageBucket(message, swipeId);
    const activeComicPlanEntries = [...runtimeEntries.values()]
      .filter(
        (rt) =>
          rt.target.chatId === chatId &&
          rt.target.messageId === messageId &&
          rt.target.swipeId === swipeId &&
          isComicPlanAnnotationId(rt.target.annotationId) &&
          rt.phase !== 'error',
      )
      .sort(
        (a, b) =>
          a.startedAt - b.startedAt ||
          (a.queuePosition ?? 0) - (b.queuePosition ?? 0) ||
          a.target.annotationId.localeCompare(b.target.annotationId),
      );
    const savingPageIds = new Set<string>();
    for (const planEntry of activeComicPlanEntries) {
      if (planEntry.phase === 'saving' && planEntry.savingStoryboardPageId) {
        savingPageIds.add(planEntry.savingStoryboardPageId);
      }
    }
    const savedPages = (bucket?.storyboards ?? []).filter((page) => !savingPageIds.has(page.id));
    const activePanelIdsByPage = new Map<string, Set<string>>();
    for (const page of savedPages) {
      const panelIds = new Set<string>();
      for (const panel of page.panels) {
        if (panel.annotationId) {
          panelIds.add(panel.annotationId);
        }
      }
      activePanelIdsByPage.set(page.id, panelIds);
    }

    const floorRef: HydratedFloorRef = {
      chatId,
      messageId,
      swipeId,
      mesEl,
      message,
    };
    hydratedFloors.set(messageId, floorRef);
    ensureVoiceWatcher();
    syncActionButtonsForFloor(floorRef);

    const mesText = mesEl.querySelector<HTMLElement>('.mes_text') ?? mesEl;

    const existingEntry = messageEntries.get(messageId);
    if (existingEntry) {
      if (existingEntry.chatId !== chatId || existingEntry.swipeId !== swipeId) {
        closeLightboxIfMatches({
          chatId: existingEntry.chatId,
          messageId: existingEntry.messageId,
          swipeId: existingEntry.swipeId,
        });
        teardownMessageCards(existingEntry);
        unmountVoiceCard(messageId);
      } else if (existingEntry.mesEl !== mesEl) {
        teardownMessageCards(existingEntry);
        unmountVoiceCard(messageId);
      }
    }

    const allAnnotations = bucket?.annotations ?? [];
    const standaloneAnnotations = allAnnotations.filter(
      (ann) =>
        !(
          ann.comicPageId &&
          (activePanelIdsByPage.get(ann.comicPageId)?.has(ann.id) ||
            savingPageIds.has(ann.comicPageId))
        ),
    );

    if (
      standaloneAnnotations.length === 0 &&
      savedPages.length === 0 &&
      activeComicPlanEntries.length === 0
    ) {
      const staleEntry = messageEntries.get(messageId);
      if (staleEntry) {
        teardownMessageCards(staleEntry);
      }
      closeLightboxIfMatches({ chatId, messageId, swipeId });
      removeOrphanedZone(mesText);
      const voiceHost = syncVoiceForFloor(floorRef);
      removeStrayCardHosts(mesText, new Set(), new Set(), voiceHost);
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
        comicCards: new Map(),
      };
      messageEntries.set(messageId, entry);
    }

    const desiredStandaloneIds = new Set(standaloneAnnotations.map((ann) => ann.id));
    for (const [id, record] of [...entry.cards.entries()]) {
      if (!desiredStandaloneIds.has(id)) {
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
    const allAnnotationIds = new Set(allAnnotations.map((ann) => ann.id));
    if (
      lightboxState.open &&
      lightboxState.target &&
      lightboxState.target.chatId === chatId &&
      lightboxState.target.messageId === messageId &&
      lightboxState.target.swipeId === swipeId &&
      !allAnnotationIds.has(lightboxState.target.annotationId)
    ) {
      closeLightboxIfMatches(lightboxState.target);
    }

    const desiredComicKeys = new Set<string>(savedPages.map((page) => page.id));
    for (const planEntry of activeComicPlanEntries) {
      desiredComicKeys.add(planEntry.target.annotationId);
    }
    for (const [key, record] of [...entry.comicCards.entries()]) {
      if (!desiredComicKeys.has(key)) {
        unmountCard(record);
        entry.comicCards.delete(key);
      }
    }

    const blocks = getParagraphBlocks(mesText);
    const extractedDom = extractBlockAwareDomText(mesText);
    const domText = extractedDom.text;
    const domSegments = extractedDom.segments;
    const rawText = message.mes ?? '';
    const characters = mergeCharacterCards(settings.globalCharacters, chatSettings.characters);
    const blockIndexMap = new Map<Element, number>(blocks.map((el, idx) => [el, idx]));

    const blockIndexOfNode = (node: Node): number | null => {
      let cur: Node | null = node;
      while (cur && cur !== mesText) {
        if (cur.nodeType === 1) {
          const idx = blockIndexMap.get(cur as Element);
          if (idx !== undefined) return idx;
        }
        cur = cur.parentNode;
      }
      return null;
    };

    const domRangeEndBlock = (start: number, end: number): number | null => {
      if (blocks.length === 0 || domSegments.length === 0) return null;
      const slice = domText.slice(start, end);
      const trimmedEnd = end - (slice.match(/[\s\r\n]+$/)?.[0].length ?? 0);
      const targetOffset = Math.max(start, trimmedEnd - 1);
      for (let i = domSegments.length - 1; i >= 0; i -= 1) {
        const seg = domSegments[i]!;
        if (seg.start <= targetOffset && targetOffset < seg.end) {
          return blockIndexOfNode(seg.node);
        }
      }
      for (let i = domSegments.length - 1; i >= 0; i -= 1) {
        const seg = domSegments[i]!;
        if (seg.start < trimmedEnd && seg.end > start) {
          return blockIndexOfNode(seg.node);
        }
      }
      return null;
    };

    const matchLinesToBlock = (rawLines: readonly string[]): number | null => {
      const lines = rawLines.map((line) => line.trim()).filter(Boolean);
      const lastLine = lines[lines.length - 1];
      if (!lastLine || blocks.length === 0) return null;
      if (lines.length > 1) {
        const joined = lines.join('\n\n');
        const first = domText.indexOf(joined);
        if (first >= 0 && domText.indexOf(joined, first + 1) < 0) {
          return domRangeEndBlock(first, first + joined.length);
        }
      }
      const candidates: number[] = [];
      for (let i = 0; i < blocks.length; i += 1) {
        if ((blocks[i]!.textContent ?? '').includes(lastLine)) {
          candidates.push(i);
        }
      }
      if (candidates.length === 0) return null;
      if (candidates.length === 1) return candidates[0]!;
      if (lines.length > 1) {
        const prevLines = lines.slice(0, -1);
        const disambiguated = candidates.filter((idx) => {
          let cursor = idx;
          let cursorPos = (blocks[idx]!.textContent ?? '').lastIndexOf(lastLine);
          for (let li = prevLines.length - 1; li >= 0; li -= 1) {
            const needle = prevLines[li]!;
            const curText = blocks[cursor]!.textContent ?? '';
            const sameBlockIdx = cursorPos > 0 ? curText.lastIndexOf(needle, cursorPos - 1) : -1;
            if (sameBlockIdx >= 0) {
              cursorPos = sameBlockIdx;
              continue;
            }
            let found = -1;
            for (let bi = cursor - 1; bi >= 0; bi -= 1) {
              const text = (blocks[bi]!.textContent ?? '').trim();
              if (!text) continue;
              if (text.includes(needle)) found = bi;
              break;
            }
            if (found < 0) return false;
            cursor = found;
            cursorPos = (blocks[found]!.textContent ?? '').lastIndexOf(needle);
          }
          return true;
        });
        if (disambiguated.length === 1) return disambiguated[0]!;
      }
      return null;
    };

    const resolveAnchorWithBlock = (
      anchor: TextAnchor,
    ): { resolution: ReturnType<typeof resolveAnchor>; endBlock: number | null } => {
      const domRes = resolveAnchor(domText, anchor, { characters });
      if (domRes.status !== 'orphaned') {
        return { resolution: domRes, endBlock: domRangeEndBlock(domRes.start, domRes.end) };
      }
      if (rawText === domText) {
        return { resolution: domRes, endBlock: null };
      }
      const rawRes = resolveAnchor(rawText, anchor, { characters });
      if (rawRes.status === 'orphaned') {
        return { resolution: rawRes, endBlock: null };
      }
      // Project raw match back into visible DOM coordinates instead of reusing raw paragraph indices.
      const normalizedExact = rawRes.matchedText.replace(/\r\n?/g, '\n');
      const normalizedAnchor: TextAnchor = {
        ...anchor,
        exact: normalizedExact,
        prefix: anchor.prefix.replace(/\r\n?/g, '\n'),
        suffix: anchor.suffix.replace(/\r\n?/g, '\n'),
      };
      const projected = resolveAnchor(domText, normalizedAnchor, { characters });
      if (projected.status !== 'orphaned') {
        return { resolution: rawRes, endBlock: domRangeEndBlock(projected.start, projected.end) };
      }
      const cleanedMatched = cleanMessageText(rawRes.matchedText, settings.textCleaning).cleanedText;
      if (cleanedMatched.trim()) {
        const cleanedProjected = resolveAnchor(
          domText,
          { ...normalizedAnchor, exact: cleanedMatched.replace(/\r\n?/g, '\n') },
          { characters },
        );
        if (cleanedProjected.status !== 'orphaned') {
          return { resolution: rawRes, endBlock: domRangeEndBlock(cleanedProjected.start, cleanedProjected.end) };
        }
        const byLine = matchLinesToBlock(cleanedMatched.split(/[\r\n]+/));
        if (byLine !== null) {
          return { resolution: rawRes, endBlock: byLine };
        }
      }
      return { resolution: rawRes, endBlock: matchLinesToBlock(normalizedExact.split(/[\r\n]+/)) };
    };

    const resolveAnchorEndBlock = (anchor: TextAnchor): number | null =>
      resolveAnchorWithBlock(anchor).endBlock;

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

    for (const annotation of standaloneAnnotations) {
      const { resolution, endBlock } = resolveAnchorWithBlock(annotation.anchor);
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
        if (endBlock !== null) {
          let list = byBlock.get(endBlock);
          if (!list) {
            list = [];
            byBlock.set(endBlock, list);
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

    const ensureComicRecord = (
      cardKey: string,
      planningMeta: PendingComicPlanMeta | null,
      planningPhase: ComicPlanningPhase,
      page: StoryboardPage | null,
      panelAnnotations: SentenceAnnotation[],
    ): MountedComicCardRecord => {
      const existing = entry!.comicCards.get(cardKey);
      if (existing) {
        existing.state.planningMeta = planningMeta ? { ...planningMeta } : null;
        existing.state.planningPhase = planningPhase;
        existing.state.page = page ? cloneStoryboardPage(page) : null;
        existing.state.panelAnnotations = panelAnnotations.map(cloneAnnotation);
        return existing;
      }
      const created = mountComicCard(
        doc,
        cardKey,
        chatId,
        messageId,
        swipeId,
        planningMeta,
        planningPhase,
        page,
        panelAnnotations,
      );
      entry!.comicCards.set(cardKey, created);
      return created;
    };

    const annotationById = new Map<string, SentenceAnnotation>(
      allAnnotations.map((ann) => [ann.id, ann]),
    );
    const comicByBlock = new Map<number, MountedComicCardRecord[]>();
    const fallbackComicCards: MountedComicCardRecord[] = [];

    const pushComicPlacement = (blockIdx: number | null, record: MountedComicCardRecord): void => {
      if (blockIdx !== null && blocks.length > 0) {
        const clamped = Math.max(0, Math.min(blockIdx, blocks.length - 1));
        let list = comicByBlock.get(clamped);
        if (!list) {
          list = [];
          comicByBlock.set(clamped, list);
        }
        list.push(record);
      } else {
        fallbackComicCards.push(record);
      }
    };

    for (const page of savedPages) {
      const linked: SentenceAnnotation[] = [];
      const seenLinked = new Set<string>();
      for (const panel of page.panels) {
        if (!panel.annotationId || seenLinked.has(panel.annotationId)) continue;
        const found = annotationById.get(panel.annotationId);
        if (found) {
          linked.push(found);
          seenLinked.add(found.id);
          syncLightboxAnnotation(
            { chatId, messageId, swipeId, annotationId: found.id },
            cloneAnnotation(found),
          );
        }
      }

      const record = ensureComicRecord(page.id, null, null, page, linked);
      let resolvedBlock: number | null = null;
      if (blocks.length > 0) {
        for (const anchor of page.sourceAnchors ?? []) {
          const endBlock = resolveAnchorEndBlock(anchor);
          if (endBlock !== null && (resolvedBlock === null || endBlock > resolvedBlock)) {
            resolvedBlock = endBlock;
          }
        }
        if (resolvedBlock === null) {
          for (const ann of linked) {
            const endBlock = resolveAnchorEndBlock(ann.anchor);
            if (endBlock !== null && (resolvedBlock === null || endBlock > resolvedBlock)) {
              resolvedBlock = endBlock;
            }
          }
        }
      }
      pushComicPlacement(resolvedBlock, record);
    }

    for (const planEntry of activeComicPlanEntries) {
      const planCardKey = planEntry.target.annotationId;
      const planPhase = toComicPlanningPhase(planEntry);
      const planMeta: PendingComicPlanMeta = planEntry.pendingComicPlan ?? {
        excerpt: '',
        profileName:
          settings.profiles.find(
            (p) => p.id === settings.comicProfileId && p.mode === 'comic',
          )?.name ??
          settings.profiles.find((p) => p.mode === 'comic')?.name ??
          '',
      };
      const record = ensureComicRecord(planCardKey, planMeta, planPhase, null, []);
      let resolvedBlock: number | null = null;
      if (blocks.length > 0) {
        if (planMeta.anchor) {
          resolvedBlock = resolveAnchorEndBlock(planMeta.anchor);
        }
        if (resolvedBlock === null && planMeta.paragraphAnchorText) {
          resolvedBlock = matchLinesToBlock(planMeta.paragraphAnchorText.split(/[\r\n]+/));
        }
      }
      pushComicPlacement(resolvedBlock, record);
    }

    // Place anchored standalone cards & comic cards directly beneath their resolved paragraph blocks
    for (let blockIdx = 0; blockIdx < blocks.length; blockIdx += 1) {
      const items = byBlock.get(blockIdx);
      const comics = comicByBlock.get(blockIdx);
      if ((!items || items.length === 0) && (!comics || comics.length === 0)) continue;
      let cursor: ChildNode = blocks[blockIdx]!;
      if (items) {
        for (const item of items) {
          const record = ensureRecord(item.annotation, false, item.driftInfo);
          placeAfter(mesText, cursor, record.hostHandle.host);
          cursor = record.hostHandle.host;
        }
      }
      if (comics) {
        for (const record of comics) {
          placeAfter(mesText, cursor, record.hostHandle.host);
          cursor = record.hostHandle.host;
        }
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

    // Place fallback anchored standalone cards and fallback comic cards before .ink-orphaned-zone
    // Iterate in reverse so idempotent re-hydrates perform zero DOM moves.
    let nextRef: ChildNode | null = orphanedZone;
    for (let i = fallbackComicCards.length - 1; i >= 0; i -= 1) {
      const record = fallbackComicCards[i]!;
      placeBefore(mesText, nextRef, record.hostHandle.host);
      nextRef = record.hostHandle.host;
    }
    if (fallbackAnchored.length > 0) {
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

    const voiceHost = syncVoiceForFloor(floorRef);

    const ownedHosts = new Set<HTMLElement>(
      Array.from(entry.cards.values(), (record) => record.hostHandle.host),
    );
    const ownedComicHosts = new Set<HTMLElement>(
      Array.from(entry.comicCards.values(), (record) => record.hostHandle.host),
    );
    removeStrayCardHosts(mesText, ownedHosts, ownedComicHosts, voiceHost);
  }

  function flashRecord(record: MountedCardRecord | MountedComicCardRecord): void {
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
  }

  function scrollToAnnotation(annotationId: string): boolean {
    for (const entry of messageEntries.values()) {
      const record = entry.cards.get(annotationId);
      if (record) {
        flashRecord(record);
        return true;
      }
      for (const comicRecord of entry.comicCards.values()) {
        if (comicRecord.state.panelAnnotations.some((ann) => ann.id === annotationId)) {
          flashRecord(comicRecord);
          return true;
        }
      }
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
