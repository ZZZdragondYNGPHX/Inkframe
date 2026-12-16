import type { STMessage } from '../st/types';
import type { PendingComicPlanMeta } from '../state/runtime';
import { createAnchor, evaluateSemanticRetention, resolveAnchor, type DriftedUnit } from './anchor';
import { createCharacterIndex, findCharacterInIndex } from './charExpand';
import { cleanMessageText } from './textCleaner';
import type { CharacterCard, SentenceAnnotation, SpeechEmotion, SpeechSegment, SpeechSegmentKind, StoryboardPage,
  TextAnchor, TextCleaningConfig, VoiceScript } from './types';
import { alignSegmentRange, buildRuleVoiceScript, computeVoiceSourceHash } from './voiceScript';

interface Range { startOffset: number; endOffset: number }
export interface FloorDriftInfo { matchedText: string; retentionScore: number; driftedUnits: DriftedUnit[] }
export interface StoryAnnotationAttachment extends Range {
  annotation: SentenceAnnotation;
  driftInfo: FloorDriftInfo | null;
}
export interface StoryComicAttachment extends Range {
  cardKey: string;
  page: StoryboardPage | null;
  panelAnnotations: SentenceAnnotation[];
  planningMeta: PendingComicPlanMeta | null;
  planningPhase: 'queued' | 'prompting' | 'saving' | null;
}
export type FloorAnchorAttachment = StoryAnnotationAttachment | StoryComicAttachment;
interface BlockAttachments {
  annotationsAfter: StoryAnnotationAttachment[];
  comicsAfter: StoryComicAttachment[];
}
export interface StoryParagraphBlock extends Range, BlockAttachments {
  id: string;
  index: number;
  text: string;
}
interface FloorLayout {
  cleanedText: string;
  fallbackAnnotations: StoryAnnotationAttachment[];
  fallbackComics: StoryComicAttachment[];
  orphanedAnnotations: SentenceAnnotation[];
}
export interface StoryFloorLayout extends FloorLayout { paragraphs: StoryParagraphBlock[] }
export interface TheaterBlock extends Partial<Range>, BlockAttachments {
  id: string;
  index: number;
  kind: SpeechSegmentKind;
  speaker: string;
  characterId?: string;
  characterCard?: CharacterCard;
  segments: SpeechSegment[];
  primaryEmotion: SpeechEmotion;
  directions: string[];
}
export interface TheaterFloorLayout extends FloorLayout {
  isPreview: boolean;
  script: VoiceScript;
  blocks: TheaterBlock[];
}

export interface FloorLayoutInput {
  message: STMessage;
  textCleaning?: Partial<TextCleaningConfig>;
  characters?: CharacterCard[];
  annotations?: readonly SentenceAnnotation[];
  storyboards?: readonly StoryboardPage[];
  pendingComicPlans?: readonly {
    cardKey: string;
    planningMeta: PendingComicPlanMeta;
    planningPhase: NonNullable<StoryComicAttachment['planningPhase']>;
    savingStoryboardPageId?: string;
    createdAt?: number;
  }[];
  voiceScript?: VoiceScript | null;
}

export function resolveAnchorInCleanedText(cleanedText: string, rawText: string, sourceOffsets: readonly number[],
  anchor: TextAnchor, characters: CharacterCard[] = []): (Range & { driftInfo: FloorDriftInfo | null }) | undefined {
  const clean = resolveAnchor(cleanedText, anchor, { characters });
  let startOffset: number, endOffset: number;
  let usedRawProjection = false;
  if (clean.status === 'exact') {
    startOffset = clean.start;
    endOffset = clean.end;
  } else {
    const raw = rawText !== cleanedText ? resolveAnchor(rawText, anchor, { characters }) : undefined;
    const preferRaw = raw && raw.status !== 'orphaned' && (clean.status === 'orphaned' || raw.status === 'exact');
    if (preferRaw) {
      // Synthetic replacements have offset -1. A fully hidden quote has no visible location.
      startOffset = sourceOffsets.findIndex(offset => offset >= raw.start && offset < raw.end);
      if (startOffset >= 0) {
        endOffset = startOffset + 1;
        for (let i = endOffset; i < sourceOffsets.length; i++) {
          const offset = sourceOffsets[i]!;
          if (offset >= raw.end) break;
          if (offset >= raw.start) endOffset = i + 1;
        }
        usedRawProjection = true;
      } else if (clean.status === 'orphaned') {
        return;
      } else {
        startOffset = clean.start;
        endOffset = clean.end;
      }
    } else if (clean.status !== 'orphaned') {
      startOffset = clean.start;
      endOffset = clean.end;
    } else {
      return;
    }
  }
  const matchedText = cleanedText.slice(startOffset, endOffset);
  const retention = usedRawProjection || clean.status === 'orphaned'
    ? evaluateSemanticRetention(anchor, matchedText, { characters })
    : clean;
  const driftInfo = retention.semanticStatus === 'drifted' && !retention.driftDismissed
    ? { matchedText, retentionScore: retention.retentionScore, driftedUnits: retention.driftedUnits } : null;
  return { startOffset, endOffset, driftInfo };
}

function collectAttachments(input: FloorLayoutInput) {
  const { message, annotations = [], storyboards = [], pendingComicPlans = [], characters } = input;
  const { cleanedText, sourceOffsets } = cleanMessageText(message.mes, input.textCleaning);
  const resolve = (anchor: TextAnchor) => resolveAnchorInCleanedText(cleanedText, message.mes, sourceOffsets, anchor, characters);
  const fromText = (text?: string) => text?.trim() ? resolve(createAnchor(text, 0, text.length)) : undefined;
  const byId = new Map(annotations.map(ann => [ann.id, ann]));
  const saving = new Set(pendingComicPlans.flatMap(plan => plan.savingStoryboardPageId ? [plan.savingStoryboardPageId] : []));
  const panelIds = new Set<string>();
  const orphanedAnnotations: SentenceAnnotation[] = [];
  const items: { item: FloorAnchorAttachment; createdAt: number }[] = [];
  const unplaced = { startOffset: -1, endOffset: -1 };
  for (const page of storyboards) {
    if (saving.has(page.id)) continue;
    const ids = new Set(page.panels.map(panel => panel.annotationId));
    const panelAnnotations: SentenceAnnotation[] = [];
    for (const id of ids) {
      const ann = id && byId.get(id);
      if (!ann) continue;
      panelAnnotations.push(ann);
      if (ann.comicPageId === page.id) panelIds.add(ann.id);
    }
    let ranges = (page.sourceAnchors ?? []).map(resolve).filter(range => range !== undefined);
    if (!ranges.length) ranges = panelAnnotations.map(ann => resolve(ann.anchor)).filter(range => range !== undefined);
    if (!ranges.length && !page.sourceAnchors?.length) {
      ranges = (page.sourceSelections ?? [page.sourceExcerpt]).map(fromText).filter(range => range !== undefined);
    }
    const range = ranges.length ? { startOffset: Math.min(...ranges.map(r => r.startOffset)),
      endOffset: Math.max(...ranges.map(r => r.endOffset)) } : unplaced;
    items.push({ createdAt: page.createdAt, item: { ...range, cardKey: page.id, page, panelAnnotations,
      planningMeta: null, planningPhase: null } });
  }
  for (const { cardKey, planningMeta, planningPhase, createdAt } of pendingComicPlans) {
    const range = (planningMeta.anchor && resolve(planningMeta.anchor))
      ?? fromText(planningMeta.paragraphAnchorText) ?? fromText(planningMeta.excerpt) ?? unplaced;
    items.push({ createdAt: createdAt ?? Infinity, item: { cardKey, planningMeta, planningPhase, page: null,
      panelAnnotations: [], startOffset: range.startOffset, endOffset: range.endOffset } });
  }
  for (const annotation of annotations) {
    if (panelIds.has(annotation.id) || (annotation.comicPageId && saving.has(annotation.comicPageId))) continue;
    const range = resolve(annotation.anchor);
    if (range) items.push({ createdAt: annotation.createdAt, item: { annotation, ...range } });
    else orphanedAnnotations.push(annotation);
  }
  items.sort((a, b) => a.item.startOffset - b.item.startOffset || a.createdAt - b.createdAt);
  return { cleanedText, orphanedAnnotations, items };
}

// Place attachments on complete blocks. Gaps belong to the preceding block.
// Beyond the last known block, only trailing punctuation and whitespace count.
function placeAttachments(layout: ReturnType<typeof collectAttachments>, blocks: (Partial<Range> & BlockAttachments)[]): FloorLayout {
  const { cleanedText, orphanedAnnotations, items } = layout;
  const fallbackAnnotations: StoryAnnotationAttachment[] = [], fallbackComics: StoryComicAttachment[] = [];
  const located = blocks.filter((block): block is Range & BlockAttachments =>
    block.startOffset !== undefined && block.endOffset !== undefined);
  for (const { item } of items) {
    const end = item.endOffset;
    // Ranges can overlap. Find the last block starting before the exclusive end.
    let low = 0, high = located.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (located[mid]!.startOffset < end) low = mid + 1;
      else high = mid;
    }
    const previous = located[low - 1];
    const next = located[low];
    // Speaker prefixes (e.g. "林深：") skipped by voice rules sit on the same line right before `next`.
    const belongsToNext = Boolean(
      next &&
      item.startOffset >= 0 &&
      end <= next.startOffset &&
      !/[\r\n]/.test(cleanedText.slice(end, next.startOffset)) &&
      (!previous || /[\r\n]/.test(cleanedText.slice(previous.endOffset, item.startOffset))),
    );
    const between = low < located.length && located.length === blocks.length;
    const target = belongsToNext
      ? next
      : previous && (end <= previous.endOffset || between || /^[\s\p{P}*]*$/u.test(cleanedText.slice(previous.endOffset, end)))
        ? previous : undefined;
    if ('annotation' in item) (target?.annotationsAfter ?? fallbackAnnotations).push(item);
    else (target?.comicsAfter ?? fallbackComics).push(item);
  }
  return { cleanedText, orphanedAnnotations, fallbackAnnotations, fallbackComics };
}

export function buildStoryLayout(input: FloorLayoutInput): StoryFloorLayout {
  const layout = collectAttachments(input);
  const paragraphs: StoryParagraphBlock[] = [];
  for (const line of layout.cleanedText.matchAll(/[^\r\n]+/g)) {
    const text = line[0].trim();
    if (!text) continue;
    const startOffset = line.index + line[0].length - line[0].trimStart().length;
    paragraphs.push({ id: 'p-' + startOffset, index: paragraphs.length, text, startOffset, endOffset: startOffset + text.length,
      annotationsAfter: [], comicsAfter: [] });
  }
  return { ...placeAttachments(layout, paragraphs), paragraphs };
}

function canGroup(previous: TheaterBlock, next: SpeechSegment, text: string): boolean {
  if (previous.kind !== next.kind) return false;
  if (next.kind === 'narration') {
    return previous.endOffset !== undefined && next.startOffset !== undefined &&
      !/[\r\n]/.test(text.slice(previous.endOffset, next.startOffset));
  }
  if (
    previous.endOffset !== undefined &&
    next.startOffset !== undefined &&
    /\r?\n[ \t]*\r?\n/.test(text.slice(previous.endOffset, next.startOffset))
  ) {
    return false;
  }
  if (previous.characterId || next.characterId) return previous.characterId === next.characterId;
  const normalize = (name: string) => name.replace(/\s/g, '').toLowerCase();
  return normalize(previous.speaker) === normalize(next.speaker);
}

export function* alignVoiceSegments(script: VoiceScript, cleanedText: string): Generator<SpeechSegment> {
  let cursor = 0;
  for (const original of script.segments) {
    let segment = original;
    const { startOffset, endOffset } = original;
    if (startOffset === undefined || endOffset === undefined || startOffset < cursor || endOffset <= startOffset ||
        endOffset > cleanedText.length) {
      const range = alignSegmentRange(cleanedText, original.rawText, cursor);
      segment = { ...original, startOffset: range?.start, endOffset: range?.end,
        rawText: range ? cleanedText.slice(range.start, range.end) : original.rawText };
    }
    cursor = segment.endOffset ?? cursor;
    yield segment;
  }
}

export function buildTheaterLayout(input: FloorLayoutInput): TheaterFloorLayout {
  const layout = collectAttachments(input);
  const { message, characters = [], voiceScript } = input;
  const index = createCharacterIndex(characters);
  const sourceHash = computeVoiceSourceHash(message, input.textCleaning);
  const stored = voiceScript?.sourceHash === sourceHash && voiceScript.segments.length ? voiceScript : undefined;
  const script = stored ?? buildRuleVoiceScript({ text: layout.cleanedText, sourceHash, characters, preview: true,
    defaultSpeaker: message.name?.trim() || '角色' }, index);
  const blocks: TheaterBlock[] = [];
  for (const segment of alignVoiceSegments(script, layout.cleanedText)) {
    let block = blocks.at(-1);
    if (!block || !canGroup(block, segment, layout.cleanedText)) {
      const { kind, speaker, characterId } = segment;
      block = { id: segment.id, index: blocks.length, kind, speaker, characterId, characterCard: findCharacterInIndex(index, speaker, characterId),
        segments: [], primaryEmotion: 'neutral', directions: [], annotationsAfter: [], comicsAfter: [] };
      blocks.push(block);
    }
    block.segments.push(segment);
    block.startOffset ??= segment.startOffset;
    block.endOffset = segment.endOffset ?? block.endOffset;
    if (block.primaryEmotion === 'neutral') block.primaryEmotion = segment.emotion;
    const direction = segment.direction?.trim();
    if (direction && !block.directions.includes(direction)) block.directions.push(direction);
  }
  return { ...placeAttachments(layout, blocks), script, isPreview: !stored, blocks };
}

export function computeKaraokeProgress(text: string, currentTime: number, duration: number) {
  const chars = Array.from(text);
  if (!chars.length || !Number.isFinite(duration) || duration <= 0 || !(currentTime > 0)) {
    return { revealedChars: 0, charProgress: 0, ratio: 0 };
  }
  const lead = 0.03, tail = 0.02;
  const elapsed = currentTime / duration;
  if (elapsed >= 1 - tail) return { revealedChars: chars.length, charProgress: 0, ratio: 1 };
  const ratio = Math.max(0, (elapsed - lead) / (1 - lead - tail));
  const weights = chars.map(char => /[。！？!?…—–]/.test(char) ? 2.4 : /[，,、；;：:\s]/.test(char) ? 1.8 : 1);
  let remaining = ratio * weights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, weight] of weights.entries()) {
    if (remaining + 1e-10 < weight) return { revealedChars: index, charProgress: remaining / weight, ratio };
    remaining = Math.max(0, remaining - weight);
  }
  return { revealedChars: chars.length, charProgress: 0, ratio: 1 };
}
