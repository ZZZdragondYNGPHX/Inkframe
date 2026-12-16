import { getMessageInkframe } from '../st/messageData';
import type { STMessage } from '../st/types';
import { resolveAnchor } from './anchor';
import { createCharacterIndex, findCharacterInIndex, formatCharacterRef, joinPromptParts, type CharacterLookupIndex } from './charExpand';
import { isGalScenePlan } from './galTimeline';
import { cleanMessageText } from './textCleaner';
import type {
  AnnotationImpact, CharacterCard, DraftCharacterSlot, DynamicResolution, DynamicResolutionMode, ImpactDetail,
  LedgerNode, PromptMode, SentenceAnnotation, TextCleaningConfig, TextCleanResult,
  UsedFactSnapshot, VisualEvent, VisualEvidenceRef, VisualFact, VisualFactCategory, VisualState,
} from './types';

/** FNV-1a 128 over canonical JSON, with each UTF-16 code unit fed low byte first. */
export function computeDeterministicDigest(parts: unknown[]): string {
  const json = JSON.stringify(parts, (_, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]));
  });
  let hash = 0x6c62272e07bb014262b821756295c58dn;
  const prime = 0x1000000000000000000013bn;
  for (let i = 0; i < json.length; i++) {
    const unit = json.charCodeAt(i);
    hash = BigInt.asUintN(128, (hash ^ BigInt(unit & 255)) * prime);
    hash = BigInt.asUintN(128, (hash ^ BigInt(unit >>> 8)) * prime);
  }
  return hash.toString(16).padStart(32, '0');
}

export function isVisibleMessage(message: STMessage | undefined): message is STMessage {
  return !!message && !message.is_system && typeof message.mes === 'string';
}

interface MessageSource {
  identity: string;
  cleaningDigest: string;
  clean: TextCleanResult;
  sourceHash: string;
  prefix?: { parent: string; digest: string };
}
const sources = new WeakMap<STMessage, MessageSource>();

function cleaningKey(config?: Partial<TextCleaningConfig>): string {
  // Read mutable settings once per walk. Saved presets do not affect the active rules.
  return JSON.stringify([config?.enabled, config?.stripInvisibleChars, config?.rules]);
}

function messageSource(message: STMessage, messageUid: string, swipeUid: string,
  textCleaning?: Partial<TextCleaningConfig>, cleaningDigest = cleaningKey(textCleaning)): MessageSource {
  const fields = [messageUid, swipeUid, message.name ?? '', !!message.is_user, !!message.is_system];
  const identity = JSON.stringify(fields);
  const cached = sources.get(message);
  if (cached && cached.clean.raw === message.mes && cached.cleaningDigest === cleaningDigest && cached.identity === identity) return cached;

  const clean = cleanMessageText(message.mes, textCleaning);
  // Encode runs of consecutive UTF-16 offsets. Identity mappings keep their original hash.
  const jumps: number[] = [];
  let expected = 0;
  clean.sourceOffsets.forEach((offset, i) => {
    if (offset !== expected) jumps.push(i, offset);
    expected = offset < 0 ? -1 : offset + 1;
  });
  const parts: unknown[] = [...fields, clean.cleanedText];
  if (jumps.length) parts.push(jumps);
  const source = { identity, cleaningDigest, clean, sourceHash: computeDeterministicDigest(parts) };
  sources.set(message, source);
  return source;
}

export function computeMessageSourceHash(message: STMessage, messageUid: string, swipeUid: string,
  textCleaning?: Partial<TextCleaningConfig>): string {
  return messageSource(message, messageUid, swipeUid, textCleaning).sourceHash;
}

function entityCard(index: CharacterLookupIndex, nameOrId: string) {
  const key = nameOrId.trim().replace(/^char:/i, '').trim();
  return (/^[@＠]/.test(key) ? undefined : findCharacterInIndex(index, '', key)) ?? findCharacterInIndex(index, key);
}

export function normalizeCharacterEntityId(nameOrId: string, characters?: CharacterCard[] | CharacterLookupIndex): string {
  const index = Array.isArray(characters) ? createCharacterIndex(characters) : characters;
  const card = index && entityCard(index, nameOrId);
  const key = nameOrId.trim().replace(/^char:/i, '').trim().replace(/^[@＠]/, '').trim();
  return 'char:' + (card?.id ?? key.toLowerCase());
}

export function normalizeObjectEntityId(name: string): string {
  return 'obj:' + name.normalize('NFKC').trim().replace(/^obj:/i, '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function byOffset(a: VisualEvent, b: VisualEvent): number {
  return a.effectiveOffset - b.effectiveOffset || Number(a.source === 'user') - Number(b.source === 'user');
}

type NodeInput = Pick<LedgerNode, 'messageUid' | 'swipeUid' | 'sourceHash' | 'parentDigest' | 'readThrough' | 'coverage' | 'events'>;
export function createLedgerNode(params: NodeInput): LedgerNode {
  const { messageUid, swipeUid, sourceHash, parentDigest, readThrough, coverage } = params;
  const events = params.events.map(event => ({ ...event })).sort(byOffset);
  const nodeDigest = computeDeterministicDigest([parentDigest, messageUid, swipeUid, sourceHash, readThrough, coverage, events]);
  return { ...params, events, schemaVersion: 1, id: 'node:' + nodeDigest, nodeDigest,
    createdAt: events.reduce((latest, event) => Math.max(latest, event.createdAt), 0) };
}

type ManualInput = Omit<VisualEvent, 'id' | 'source' | 'scope' | 'effectiveOffset' | 'createdAt'> &
  Partial<Pick<VisualEvent, 'scope' | 'effectiveOffset' | 'createdAt'>>;
export function createManualFactEvent(input: ManualInput): VisualEvent {
  const scene = input.entityId === 'scene' || input.operation === 'enter_scene';
  const event = { ...input, scope: input.scope ?? (scene ? 'scene' : 'persistent'),
    effectiveOffset: input.effectiveOffset ?? 0, createdAt: input.createdAt ?? 0, source: 'user' as const };
  return { ...event, id: 'user:' + computeDeterministicDigest([event]) };
}

export function createEmptyVisualState(historyDigest = computeDeterministicDigest([])): VisualState {
  return { sceneId: 'scene', historyDigest, scene: {}, characters: {}, objects: {}, clearedCharacterFields: {} };
}

const isItem = (fact: VisualEvent | VisualFact | UsedFactSnapshot) =>
  fact.category === 'held_item' || fact.category === 'prop';
const isOwner = (fact: VisualFact) => fact.field === 'owner' && fact.value.startsWith('char:');
const factKey = (entityId: string, field: string) => JSON.stringify([entityId, field]);

// A clear can outlive the last fact carrying the old card's name.
type LedgerState = VisualState & { clearedCharacterLabels?: Record<string, string> };

function lookup(state: VisualState, entityId: string, field: string): VisualFact | undefined {
  if (entityId.startsWith('obj:')) {
    const object = state.objects[entityId];
    return object?.field === field ? object : undefined;
  }
  const fields = entityId === 'scene' ? state.scene : state.characters[entityId];
  return fields && Object.hasOwn(fields, field) ? fields[field] : undefined;
}

export function collectActiveFactsList(state: VisualState): VisualFact[] {
  return [...Object.values(state.scene), ...Object.values(state.characters).flatMap(fields => Object.values(fields)),
    ...Object.values(state.objects)];
}

/** Only touch copies. A shot may branch from the persistent state and be discarded after one cut. */
export function applyVisualEvent(state: LedgerState, event: VisualEvent, evidence?: VisualEvidenceRef): VisualState {
  const { operation, entityId, entityLabel, category, field, targetEntityId } = event;
  const previous = lookup(state, entityId, field);
  const fromObject = operation === 'transfer' && entityId.startsWith('obj:');
  const value = fromObject ? entityLabel.trim() || entityId.slice(4)
    : event.value?.trim() || (operation === 'transfer' ? previous?.value : undefined);
  if (operation === 'set' && !value) return state;
  if (operation === 'transfer') {
    if (!isItem(event) || !value || !targetEntityId?.startsWith('char:') || targetEntityId === entityId) return state;
    const target = lookup(state, targetEntityId, field);
    if ((previous && !isItem(previous)) || (target && !isItem(target))) return state;
  }

  const next: LedgerState = { ...state, scene: { ...state.scene }, characters: { ...state.characters },
    objects: { ...state.objects }, clearedCharacterFields: { ...state.clearedCharacterFields },
    historyDigest: computeDeterministicDigest([state.historyDigest, event]) };
  const fact = (id: string, label: string, key: string, text: string, kind = category): VisualFact => ({
    id: factKey(id, key), entityId: id, entityLabel: label, category: kind, field: key, value: text,
    scope: event.scope, source: event.source, sourceEventId: event.id, pinned: event.source === 'user', updatedAt: event.createdAt,
    evidence: evidence ?? (event.evidenceQuote ? { quote: event.evidenceQuote } : undefined),
  });

  function removeCharacterField(id: string, key: string, cleared: boolean): void {
    const old = lookup(next, id, key);
    if (old && isItem(old)) {
      const itemId = normalizeObjectEntityId(old.value);
      if (next.objects[itemId]?.value === id) delete next.objects[itemId];
    }
    const fields = { ...next.characters[id] };
    delete fields[key];
    if (Object.keys(fields).length) next.characters[id] = fields;
    else delete next.characters[id];
    const keys = (next.clearedCharacterFields[id] ?? []).filter(name => name !== key);
    if (cleared) keys.push(key);
    if (keys.length) {
      next.clearedCharacterFields[id] = keys;
      if (cleared) next.clearedCharacterLabels = { ...next.clearedCharacterLabels, [id]: old?.entityLabel ?? entityLabel };
    } else {
      delete next.clearedCharacterFields[id];
      if (next.clearedCharacterLabels?.[id]) {
        next.clearedCharacterLabels = { ...next.clearedCharacterLabels };
        delete next.clearedCharacterLabels[id];
      }
    }
  }

  if (operation === 'enter_scene' || operation === 'leave_scene') {
    const entering = operation === 'enter_scene';
    for (const old of collectActiveFactsList(state)) {
      if (old.scope === 'persistent' || (!entering && old.entityId !== entityId)) continue;
      if (old.entityId === 'scene') delete next.scene[old.field];
      else if (old.entityId.startsWith('obj:')) delete next.objects[old.entityId];
      else removeCharacterField(old.entityId, old.field, false);
    }
    if (entering) {
      next.sceneId = computeDeterministicDigest([state.sceneId, event]);
      if (value) next.scene = { ...next.scene, [field]: fact('scene', entityLabel, field, value) };
    }
    return next;
  }

  if (operation === 'clear') {
    if (entityId === 'scene') delete next.scene[field];
    else if (entityId.startsWith('char:')) removeCharacterField(entityId, field, true);
    else if (previous) {
      if (isOwner(previous)) {
        for (const held of Object.values(next.characters[previous.value] ?? {})) {
          if (isItem(held) && normalizeObjectEntityId(held.value) === entityId) removeCharacterField(previous.value, held.field, true);
        }
      }
      delete next.objects[entityId];
    }
    return next;
  }

  if (!value) return state;
  const recipient = operation === 'transfer' ? targetEntityId! : entityId;
  const label = operation === 'transfer' ? event.targetEntityLabel || recipient.slice(5) : entityLabel;
  const updated = fact(recipient, label, field, value, fromObject ? 'held_item' : category);
  if (recipient === 'scene') next.scene = { ...next.scene, [field]: updated };
  else if (recipient.startsWith('obj:')) next.objects[recipient] = updated;
  else if (recipient.startsWith('char:')) {
    removeCharacterField(recipient, field, false);
    if (isItem(event) || operation === 'transfer') {
      const itemId = normalizeObjectEntityId(value);
      if (fromObject) delete next.objects[entityId];
      // A hand-off can name a different hand/slot than the original pickup.
      let released = false;
      for (const [holder, fields] of Object.entries(next.characters)) {
        for (const held of Object.values(fields)) {
          if (!isItem(held) || normalizeObjectEntityId(held.value) !== itemId) continue;
          removeCharacterField(holder, held.field, true);
          if (holder === entityId) released = true;
        }
      }
      // The first mention of a prop may be its hand-off from a character's default outfit.
      if (operation === 'transfer' && !released && !previous && entityId.startsWith('char:')) {
        removeCharacterField(entityId, field, true);
      }
      next.objects[itemId] = fact(itemId, value, 'owner', recipient, 'prop');
    }
    next.characters[recipient] = { ...next.characters[recipient], [field]: updated };
  }
  return next;
}

interface BranchOptions {
  characters?: CharacterCard[];
  textCleaning?: Partial<TextCleaningConfig>;
}
interface ReplayOptions extends BranchOptions {
  upToMessageId: number;
  /** Public offsets, like persisted events, refer to the raw message. */
  upToOffset?: number;
  annotationId?: string;
  galBeatId?: string;
}
interface ImpactOptions extends BranchOptions {
  availableImagePaths?: Set<string>;
  existingPaths?: Set<string>;
}

function canonicalId(id: string, cards?: CharacterLookupIndex, label?: string): string {
  if (id === 'scene') return id;
  if (id.startsWith('obj:')) return normalizeObjectEntityId(id);
  if (!cards?.byId.size && id.startsWith('char:')) return id;
  const card = cards && (entityCard(cards, id) ?? (label && findCharacterInIndex(cards, label)));
  return card ? 'char:' + card.id : normalizeCharacterEntityId(id);
}

function cleanedOffset(clean: TextCleanResult, rawEnd: number): number {
  if (rawEnd <= 0 || clean.raw === clean.cleanedText || !Number.isFinite(rawEnd)) return rawEnd;
  const next = clean.sourceOffsets.findIndex(offset => offset >= rawEnd);
  return next === -1 ? clean.cleanedText.length : next;
}

/** A raw anchor is usable only if its matched characters survived cleaning. */
export function resolveVisibleAnchor(clean: TextCleanResult, anchor: SentenceAnnotation['anchor'], characters?: CharacterCard[]) {
  const resolved = resolveAnchor(clean.cleanedText, anchor, { characters });
  if (resolved.status !== 'orphaned') return { start: resolved.start, end: resolved.end };
  if (clean.raw === clean.cleanedText) return;
  const raw = resolveAnchor(clean.raw, anchor, { characters });
  if (raw.status === 'orphaned') return;
  const start = clean.sourceOffsets.indexOf(raw.start);
  const end = cleanedOffset(clean, raw.end);
  if (start >= 0 && end > start && clean.sourceOffsets[end - 1] === raw.end - 1) return { start, end };
}

function eventOffset(event: VisualEvent, clean: TextCleanResult): number {
  const end = cleanedOffset(clean, event.effectiveOffset);
  const quote = event.evidenceQuote;
  if (!quote || clean.raw === clean.cleanedText || !event.effectiveOffset) return end;
  // Keep the original sentence end (including punctuation) and repeated occurrence where possible.
  if (clean.cleanedText.lastIndexOf(quote, end - quote.length) >= 0 && end >= quote.length) return end;
  const start = clean.cleanedText.indexOf(quote);
  return start < 0 ? end : start + quote.length;
}

type Removals = Map<string, VisualEvidenceRef>;
interface Analysis {
  impacts: Map<string, AnnotationImpact>;
  paths?: Set<string>;
}

function applyAtCut(state: VisualState, event: VisualEvent, evidence: VisualEvidenceRef, removals?: Removals): VisualState {
  const after = applyVisualEvent(state, event, evidence);
  if (removals && after !== state && event.operation !== 'set') {
    if (event.operation === 'clear') removals.set(factKey(event.entityId, event.field), evidence);
    for (const old of collectActiveFactsList(state)) {
      if (!lookup(after, old.entityId, old.field)) removals.set(old.id, evidence);
    }
  }
  return after;
}

/** One causal walk for the active branch. Only inferred evidence depends on the preceding floor.
 * Manual locks survive prose edits, but never a change of message or swipe identity. */
export function collectValidBranchEvents(chat: readonly STMessage[], options: Partial<ReplayOptions> = {}, analysis?: Analysis) {
  const characterIndex = options.characters && createCharacterIndex(options.characters);
  let state = createEmptyVisualState();
  const eventsByMessage = new Map<number, VisualEvent[]>();
  const removals: Removals = new Map();
  const last = options.upToMessageId ?? chat.length - 1;
  const cleaningDigest = cleaningKey(options.textCleaning);
  for (let messageId = 0; messageId < chat.length && messageId <= last; messageId++) {
    const message = chat[messageId];
    if (!isVisibleMessage(message)) continue;
    const data = getMessageInkframe(message);
    const swipeId = String(message.swipe_id ?? 0);
    const bucket = data?.bySwipe[swipeId];
    const nodes = Array.isArray(bucket?.ledger) ? bucket.ledger : [];
    const messageUid = data?.messageUid ?? nodes[0]?.messageUid ?? String(messageId);
    const swipeUid = bucket?.swipeUid ?? nodes[0]?.swipeUid ?? swipeId;
    const source = messageSource(message, messageUid, swipeUid, options.textCleaning, cleaningDigest);
    const { clean, sourceHash } = source;
    const parent = state.historyDigest;
    if (source.prefix?.parent !== parent) source.prefix = { parent, digest: computeDeterministicDigest([parent, sourceHash]) };
    state = { ...state, historyDigest: source.prefix.digest };
    const final = messageId === last;
    const limit = final ? cleanedOffset(clean, options.upToOffset ?? Infinity) : Infinity;
    const cuts = new Map<number, SentenceAnnotation[]>([[limit, []]]);
    const owners = new Map<string, { cut: number; shotMaxEnd: number; shotMinStart?: number }>();
    const resolveCuts = analysis || nodes.some(n => Array.isArray(n?.events) && n.events.some(e => e.scope === 'shot'));
    if (Array.isArray(bucket?.annotations) && resolveCuts) {
      for (const annotation of bucket.annotations) {
        const end = resolveVisibleAnchor(clean, annotation.anchor, options.characters)?.end;
        if (end === undefined) {
          if (analysis) checkImpact(analysis, messageId, swipeId, annotation, undefined, removals, characterIndex);
        } else if (end <= limit) {
          owners.set(annotation.id, { cut: end, shotMaxEnd: end });
          if (!cuts.has(end)) cuts.set(end, []);
          cuts.get(end)!.push(annotation);
        }
      }
    }
    // A GAL cut starts on one sentence but can own evidence up to the next beat, even beyond this replay limit.
    const galBeats = resolveCuts && isGalScenePlan(bucket?.gal) ? bucket.gal.beats : undefined;
    const galBeatInfo = new Map<string, { annotationId: string; start: number; cut: number; shotMaxEnd: number }>();
    if (galBeats) {
      const starts = galBeats.flatMap(beat => {
        const range = resolveVisibleAnchor(clean, beat.startAnchor, options.characters);
        return range ? [{ id: beat.id, annotationId: beat.annotationId, start: range.start, cut: range.end }] : [];
      }).sort((a, b) => a.start - b.start);
      starts.forEach(({ id, annotationId, start, cut }, index) => {
        const shotMaxEnd = Math.max(cut, starts[index + 1]?.start ?? clean.cleanedText.length);
        galBeatInfo.set(id, { annotationId, start, cut, shotMaxEnd });
        if (cut <= limit && !cuts.has(cut)) cuts.set(cut, []);
        const owner = owners.get(annotationId);
        if (owner && galBeats.filter(beat => beat.annotationId === annotationId).length === 1) {
          owner.shotMaxEnd = Math.max(owner.shotMaxEnd, shotMaxEnd);
          owner.shotMinStart = start;
        }
      });
    }
    const events: VisualEvent[] = [];
    for (const node of nodes) {
      if (node?.schemaVersion !== 1 || node.messageUid !== messageUid || node.swipeUid !== swipeUid || !Array.isArray(node.events)) continue;
      for (const event of node.events) {
        if (event.source !== 'user' && node.sourceHash !== sourceHash) continue;
        if (event.source === 'inferred' && node.parentDigest !== parent) continue;
        if (!Number.isSafeInteger(event.effectiveOffset) || event.effectiveOffset < 0) continue;
        let effectiveOffset = eventOffset(event, clean);
        if (event.scope === 'shot' && event.galBeatId !== undefined) {
          const info = galBeatInfo.get(event.galBeatId);
          if (!info || info.annotationId !== event.annotationId || effectiveOffset <= info.start || effectiveOffset > info.shotMaxEnd) continue;
          effectiveOffset = info.cut;
        } else if (event.scope === 'shot' && event.annotationId !== undefined) {
          const owner = owners.get(event.annotationId);
          if (!owner || effectiveOffset > owner.shotMaxEnd ||
              (effectiveOffset > owner.cut && owner.shotMinStart !== undefined && effectiveOffset <= owner.shotMinStart)) continue;
          effectiveOffset = owner.cut;
        }
        if (effectiveOffset > limit) continue;
        events.push({ ...event, effectiveOffset, entityId: canonicalId(event.entityId, characterIndex, event.entityLabel),
          targetEntityId: event.targetEntityId && canonicalId(event.targetEntityId, characterIndex, event.targetEntityLabel) });
      }
    }
    events.sort(byOffset);
    const valid: VisualEvent[] = [];
    let index = 0;
    for (const end of [...cuts.keys()].sort((a, b) => a - b)) {
      const annotations = cuts.get(end)!;
      const shots: VisualEvent[] = [];
      const apply = (view: VisualState, event: VisualEvent, removed?: Removals) => applyAtCut(view, event,
        { messageId, messageUid, swipeId, swipeUid, quote: event.evidenceQuote ?? '', end: event.effectiveOffset }, removed);
      while (index < events.length && events[index]!.effectiveOffset <= end) {
        const event = events[index++]!;
        if (event.scope === 'shot') {
          if (end !== Infinity) shots.push(event);
          continue;
        }
        const after = apply(state, event, analysis && removals);
        if (after !== state) valid.push(event);
        state = after;
      }

      // The persistent prefix never absorbs a shot. Coincident annotations each get their own view.
      function viewFor(annotationId?: string, galBeatId?: string) {
        let view = state;
        const visibleRemovals = analysis && shots.length ? new Map(removals) : removals;
        for (const event of shots) {
          if (event.galBeatId !== undefined && event.galBeatId !== galBeatId) continue;
          if (event.annotationId !== undefined && event.annotationId !== annotationId) continue;
          const after = apply(view, event, analysis && visibleRemovals);
          if (after !== view && !valid.includes(event)) valid.push(event);
          view = after;
        }
        if (view !== state) view = { ...view, historyDigest: computeDeterministicDigest(
          [view.historyDigest, 'shot', end, annotationId, ...(galBeatId ? [galBeatId] : [])]) };
        return { view, visibleRemovals };
      }
      if (analysis || shots.length) {
        for (const annotation of annotations) {
          const matchingBeats = galBeats?.filter(beat => beat.annotationId === annotation.id) ?? [];
          const impactBeatId = matchingBeats.find(beat => beat.candidateId && beat.candidateId === annotation.selectedCandidateId)?.id ??
            (matchingBeats.length === 1 && galBeatInfo.get(matchingBeats[0]!.id)?.cut === end ? matchingBeats[0]!.id : undefined);
          const { view, visibleRemovals } = viewFor(annotation.id, impactBeatId);
          if (analysis) checkImpact(analysis, messageId, swipeId, annotation, view, visibleRemovals, characterIndex);
        }
      }
      if (final && end === limit && shots.length) {
        // A prefix query at a GAL anchor must not implicitly request the whole beat's shot.
        const sole = annotations.length === 1 ? annotations[0]!.id : undefined;
        const implicit = galBeats?.some(beat => beat.annotationId === sole) ? undefined : sole;
        state = viewFor(options.annotationId ?? implicit, options.galBeatId).view;
      }
    }
    if (valid.length) eventsByMessage.set(messageId, valid);
  }
  return { state, eventsByMessage };
}

export function replayVisualStateUpTo(chat: STMessage[], options: ReplayOptions): VisualState {
  return collectValidBranchEvents(chat, options).state;
}

const fieldLabels: Record<VisualFactCategory, string> = {
  wardrobe: '服装', hair: '发型', condition: '状态', held_item: '持有物', location: '地点',
  time_of_day: '时间', weather: '天气', lighting: '光线', atmosphere: '氛围', prop: '道具',
};
function fieldLabel(field: string, category?: VisualFactCategory): string {
  if (Object.hasOwn(fieldLabels, field)) return fieldLabels[field as VisualFactCategory];
  if (field === 'owner') return '归属';
  if (field === '__cleared__' || field === '__default_dynamic__') return '动态外观';
  return category && !/\p{Script=Han}/u.test(field) ? fieldLabels[category] : field;
}
function cardByEntityId(index: CharacterLookupIndex | undefined, id: string) {
  return id.startsWith('char:') ? index?.byId.get(id.slice(5)) : undefined;
}

function characterLabel(id: string, fallback: string, characters?: CharacterLookupIndex): string {
  const card = cardByEntityId(characters, id);
  return card?.qualifier ? formatCharacterRef(card).slice(1) : card?.name ?? fallback;
}

/** A chat override can replace a global card without changing the character's identity. */
function characterKey(state: LedgerState, subject: CharacterCard | string, characters?: CharacterLookupIndex): string {
  const id = typeof subject === 'string' ? normalizeCharacterEntityId(subject, characters) : 'char:' + subject.id;
  const known = (key: string) => state.characters[key] || state.clearedCharacterFields[key];
  if (known(id)) return id;
  const card = typeof subject === 'string' ? cardByEntityId(characters, id) : subject;
  const names = new Set((card ? [card.name, ...card.aliases].map(name =>
    formatCharacterRef({ name, qualifier: card.qualifier })) : [id]).map(name => normalizeCharacterEntityId(name)));
  for (const name of names) if (known(name)) return name;
  for (const [key, fields] of Object.entries(state.characters)) {
    if (cardByEntityId(characters, key)) continue;
    if (Object.values(fields).some(fact => names.has(normalizeCharacterEntityId(fact.entityLabel)))) return key;
  }
  for (const [key, label] of Object.entries(state.clearedCharacterLabels ?? {})) {
    if (cardByEntityId(characters, key)) continue;
    if (names.has(normalizeCharacterEntityId(label))) return key;
  }
  return id;
}

/** Ownership is already represented by the holder's fact. Freeze it only once. */
function promptFacts(state: VisualState): VisualFact[] {
  return collectActiveFactsList(state).filter(fact => {
    if (!fact.entityId.startsWith('obj:') || !isOwner(fact)) return true;
    return !Object.values(state.characters[fact.value] ?? {}).some(held =>
      isItem(held) && normalizeObjectEntityId(held.value) === fact.entityId);
  });
}

function dynamicFallback(state: VisualState, id: string, card?: CharacterCard) {
  if (Object.keys(state.characters[id] ?? {}).length) return;
  if (state.clearedCharacterFields[id]?.length) return { field: '__cleared__', value: '已清除' };
  const value = card?.defaultDynamic?.tags?.trim() || card?.defaultDynamic?.natural?.trim();
  if (value) return { field: '__default_dynamic__', value };
}

export function snapshotUsedFacts(state: VisualState, characterNames: readonly string[], cards?: CharacterCard[],
  draftCharacters?: readonly DraftCharacterSlot[]): UsedFactSnapshot[] {
  const characters = createCharacterIndex(cards ?? []);
  const selected = new Map<string, { name: string; card?: CharacterCard }>();
  const slots = new Map<string, DraftCharacterSlot>();
  for (const slot of draftCharacters ?? []) {
    const card = findCharacterInIndex(characters, slot.name, slot.cardId);
    if (!card && slot.cardId) continue;
    const id = characterKey(state, card ?? slot.name, characters);
    if (!slots.has(id)) slots.set(id, slot);
  }
  for (const name of characterNames) {
    const card = entityCard(characters, name);
    const id = characterKey(state, card ?? name, characters);
    const slot = slots.get(id);
    if (slot?.dynamicMode === 'empty' || slot?.dynamicOverride?.trim()) continue;
    selected.set(id, { name: card ? formatCharacterRef(card).slice(1) : name, card });
  }
  const snapshots: UsedFactSnapshot[] = promptFacts(state).filter(fact => !fact.entityId.startsWith('char:') || selected.has(fact.entityId))
    .map(fact => ({
      factId: fact.id, entityId: fact.entityId, entityLabel: selected.get(fact.entityId)?.name ?? fact.entityLabel,
      category: fact.category, field: fact.field, value: fact.value,
      sourceMessageId: fact.evidence?.messageId, sourceQuote: fact.evidence?.quote,
    }));
  for (const [entityId, { name, card }] of selected) {
    const fallback = dynamicFallback(state, entityId, card);
    if (fallback) snapshots.push({ factId: factKey(entityId, fallback.field), entityId, entityLabel: name,
      category: 'wardrobe', ...fallback });
  }
  return snapshots;
}

export function resolveCharacterDynamicFromLedger(state: VisualState, cardOrName: CharacterCard | string, mode: PromptMode,
  explicitDynamic?: string, explicitMode?: DynamicResolutionMode, characters?: CharacterCard[] | CharacterLookupIndex): DynamicResolution {
  if (explicitMode === 'empty') return { mode: 'empty' };
  if (explicitDynamic?.trim()) return { mode: 'resolved', text: explicitDynamic.trim() };
  const id = characterKey(state, cardOrName, Array.isArray(characters) ? createCharacterIndex(characters) : characters);
  const values = Object.values(state.characters[id] ?? {}).map(fact => fact.value);
  const text = mode === 'natural' ? values.join('；') : joinPromptParts(...values);
  if (text) return { mode: 'resolved', text };
  return state.clearedCharacterFields[id]?.length ? { mode: 'empty' } : { mode: 'default' };
}

export function formatVisualStateForPrompt(state: VisualState, cards?: CharacterCard[]): string {
  const characters = cards && createCharacterIndex(cards);
  const lines = promptFacts(state).map(fact => {
    const label = fact.entityId === 'scene' ? '场景' : characterLabel(fact.entityId, fact.entityLabel, characters);
    const value = isOwner(fact) ? characterLabel(fact.value, fact.value.slice(5), characters) : fact.value;
    return label + '·' + fieldLabel(fact.field, fact.category) + '：' + value;
  });
  for (const [id, fields] of Object.entries(state.clearedCharacterFields)) {
    lines.push(characterLabel(id, id.slice(5), characters) + '已清除' + fields.map(field => fieldLabel(field)).join('、') + '，勿恢复默认值');
  }
  return lines.join('\n');
}

function changedFact(state: VisualState, used: UsedFactSnapshot, removals: Removals,
  characters?: CharacterLookupIndex): ImpactDetail | undefined {
  const canonical = canonicalId(used.entityId, characters, used.entityLabel);
  const card = cardByEntityId(characters, canonical);
  const entityId = card ? characterKey(state, card, characters) : canonical;
  if (used.field === '__cleared__' || used.field === '__default_dynamic__') {
    const fallback = dynamicFallback(state, entityId, card);
    if (fallback?.field === used.field && fallback.value === used.value) return;
    const current = Object.values(state.characters[entityId] ?? {});
    if (!characters && !current.length && !fallback && used.field === '__default_dynamic__') return;
    const cleared = state.clearedCharacterFields[entityId]?.at(-1);
    const evidence = current[0]?.evidence ?? (cleared ? removals.get(factKey(entityId, cleared)) : undefined);
    return { factId: used.factId, entityLabel: used.entityLabel, field: used.field, previousValue: used.value,
      currentValue: fallback?.value ?? (current.map(fact => fact.value).join('、') || '默认外观'),
      reason: cleared && !current.length ? 'fact_cleared' : 'fact_changed',
      sourceMessageId: evidence?.messageId, sourceQuote: evidence?.quote };
  }
  const current = lookup(state, entityId, used.field);
  if (current?.value === used.value) return;
  const object = entityId.startsWith('obj:') ? current :
    isItem(used) && entityId.startsWith('char:') ? state.objects[normalizeObjectEntityId(used.value)] : undefined;
  const transfer = object && isOwner(object) && object.value !== entityId ? object : undefined;
  const evidence = transfer?.evidence ?? current?.evidence ?? removals.get(factKey(entityId, used.field));
  const holder = transfer && Object.values(state.characters[transfer.value] ?? {})[0];
  return {
    factId: used.factId, entityLabel: used.entityLabel, field: used.field, previousValue: used.value,
    currentValue: transfer ? characterLabel(transfer.value, holder?.entityLabel ?? transfer.value.slice(5), characters) : current?.value,
    reason: transfer ? 'fact_transferred' : current ? 'fact_changed' : 'fact_cleared',
    sourceMessageId: evidence?.messageId ?? used.sourceMessageId, sourceQuote: evidence?.quote ?? used.sourceQuote,
  };
}

function impactSummary(detail: ImpactDetail, category?: VisualFactCategory): string {
  if (detail.reason === 'reference_missing') return '参考图「' + detail.previousValue + '」已失效';
  const floor = detail.sourceMessageId === undefined ? '' : '在第 ' + detail.sourceMessageId + ' 楼';
  const subject = '依赖的「' + detail.entityLabel + '·' + fieldLabel(detail.field, category) + '」已' + floor;
  if (detail.reason === 'fact_cleared') return subject + '清除';
  return subject + (detail.reason === 'fact_transferred' ? '转交给' : '变更为') + '「' + detail.currentValue + '」';
}

function checkImpact(analysis: Analysis, messageId: number, swipeId: string, annotation: SentenceAnnotation,
  state: VisualState | undefined, removals: Removals, characters?: CharacterLookupIndex): void {
  if (!annotation.candidates.length) return;
  const candidate = annotation.candidates.find(item => item.id === annotation.selectedCandidateId) ??
    annotation.candidates.reduce((latest, item) => item.createdAt >= latest.createdAt ? item : latest);
  if (!candidate.lineage) return;
  const reasons: ImpactDetail[] = [];
  if (state) {
    for (const used of candidate.lineage.usedFacts ?? []) {
      const change = changedFact(state, used, removals, characters);
      if (change) reasons.push(change);
    }
  }
  if (analysis.paths) {
    for (const path of new Set(candidate.lineage.referencePaths)) {
      if (!analysis.paths.has(path)) reasons.push({ factId: 'reference:' + path, entityLabel: '参考图',
        field: 'reference', previousValue: path, reason: 'reference_missing' });
    }
  }
  const first = reasons[0];
  if (!first) return;
  const category = candidate.lineage.usedFacts?.find(fact => fact.factId === first.factId)?.category;
  analysis.impacts.set(annotation.id, {
    annotationId: annotation.id, messageId, swipeId, candidateId: candidate.id, reasons,
    severity: reasons.some(detail => detail.reason !== 'fact_changed') ? 'high' : 'medium',
    summary: impactSummary(first, category) + (reasons.length > 1 ? '，另有 ' + (reasons.length - 1) + ' 项变化' : ''),
  });
}

export function analyzeBranchImpact(chat: STMessage[], options: ImpactOptions = {}): Map<string, AnnotationImpact> {
  const impacts = new Map<string, AnnotationImpact>();
  collectValidBranchEvents(chat, options, { impacts, paths: options.availableImagePaths ?? options.existingPaths });
  return impacts;
}
