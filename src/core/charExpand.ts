import { toRaw } from 'vue';
import { resolveCharacterDynamicFromLedger } from './continuity';
import type { CharacterCard, DraftCharacterSlot, DynamicResolutionMode, PromptMode, VisualState } from './types';

export function joinPromptParts(...parts: Array<string | undefined>): string {
  return parts.map(part => part?.trim().replace(/^[,，\s]+|[,，\s]+$/g, '').replace(/(?:[,，]\s*){2,}/g, ', ') ?? '').filter(Boolean).join(', ');
}

export function splitTrailingTextBlock(text: string): { body: string; textBlock: string } {
  const index = text.search(/(?:^|\r?\n)\s*Text:/i);
  return index < 0 ? { body: text, textBlock: '' } : { body: text.slice(0, index), textBlock: text.slice(index).trim() };
}

export function appendBeforeTrailingText(base: string, ...extras: Array<string | undefined>): string {
  const { body, textBlock } = splitTrailingTextBlock(base);
  const head = joinPromptParts(body, ...extras);
  return textBlock ? [head, textBlock].filter(Boolean).join('\n') : head;
}

export function normalizeCharacterName(raw: string): string {
  const name = raw.trim();
  return /^[@＠]|[@＠]$/.test(name) ? name.replace(/^[@＠]+|[@＠]+$/g, '').trim() : name;
}

export function normalizeCharacterQualifier(raw = ''): string {
  if (raw.length <= 32 && !/[#\s\p{Cc}]/u.test(raw)) return raw;
  return Array.from(raw.replace(/[#\p{Cc}\u2028\u2029]/gu, '').trim().replace(/\s+/g, '_')).slice(0, 32).join('');
}

export function parseCharacterReference(raw: string): { name: string; qualifier: string } {
  const ref = normalizeCharacterName(raw);
  const split = ref.lastIndexOf('#');
  return split < 0 ? { name: ref, qualifier: '' }
    : { name: normalizeCharacterName(ref.slice(0, split)), qualifier: normalizeCharacterQualifier(ref.slice(split + 1)) };
}

type CharacterIdentity = Pick<CharacterCard, 'name' | 'qualifier'>;

export function characterIdentityKey(card: CharacterIdentity): string {
  return normalizeCharacterName(card.name).toLocaleLowerCase() + '#' + normalizeCharacterQualifier(card.qualifier).toLocaleLowerCase();
}

export function formatCharacterRef(card: CharacterIdentity): string {
  const qualifier = normalizeCharacterQualifier(card.qualifier);
  return '@' + normalizeCharacterName(card.name) + (qualifier ? '#' + qualifier : '');
}

export function resolveActiveGlobalCharacters(global: readonly CharacterCard[], enabledGlobalQualifiers?: readonly string[]): CharacterCard[] {
  if (enabledGlobalQualifiers === undefined) return [...global];
  const enabled = new Set(enabledGlobalQualifiers);
  return global.filter(card => enabled.has(card.qualifier ?? ''));
}

export function resolveEffectiveCharacters(global: readonly CharacterCard[], chat: readonly CharacterCard[] = [],
  enabledGlobalQualifiers?: readonly string[]): CharacterCard[] {
  return mergeCharacterCards(enabledGlobalQualifiers === undefined ? global : resolveActiveGlobalCharacters(global, enabledGlobalQualifiers), chat);
}

export function collectQualifierGroups(cards: readonly CharacterCard[]) {
  const counts = new Map<string, number>();
  for (const card of cards) {
    const qualifier = normalizeCharacterQualifier(card.qualifier);
    counts.set(qualifier, (counts.get(qualifier) ?? 0) + 1);
  }
  return Array.from(counts, ([qualifier, count]) => ({ qualifier, count })).sort((a, b) => b.count - a.count);
}

export function findDuplicateNameGroups(cards: readonly CharacterCard[]): Map<string, CharacterCard[]> {
  const groups = new Map<string, CharacterCard[]>();
  for (const card of cards) {
    const key = normalizeCharacterName(card.name).toLocaleLowerCase();
    const group = groups.get(key);
    if (group) group.push(card);
    else groups.set(key, [card]);
  }
  for (const [key, group] of groups) if (group.length < 2) groups.delete(key);
  return groups;
}

export function mergeCharacterCards(global: readonly CharacterCard[], chat: readonly CharacterCard[] = []): CharacterCard[] {
  if (!chat.length) return [...global];
  const ids = new Map<string, number>(), identities = new Map<string, number>();
  const keys = chat.map((card, index) => {
    const key = characterIdentityKey(card);
    ids.set(card.id, index);
    identities.set(key, index);
    return key;
  });
  const result = global.filter(card => !ids.has(card.id) && !identities.has(characterIdentityKey(card)));
  chat.forEach((card, i) => {
    if (ids.get(card.id) === i && identities.get(keys[i]!) === i) result.push(card);
  });
  return result;
}

export interface CharacterLookupIndex {
  byId: Map<string, CharacterCard>;
  // Exact keys include the qualifier when present. Bare fallbacks contain only qualified cards.
  names: Map<string, CharacterCard>;
  aliases: Map<string, CharacterCard>;
  fallbackNames: Map<string, CharacterCard>;
  fallbackAliases: Map<string, CharacterCard>;
  inlineRegex?: RegExp;
}

const snapshots = new WeakSet<readonly CharacterCard[]>();
const indexes = new WeakMap<readonly CharacterCard[], CharacterLookupIndex>();
const nameKey = (value: string) => normalizeCharacterName(value).toLocaleLowerCase();

function buildIndex(cards: readonly CharacterCard[]): CharacterLookupIndex {
  const index: CharacterLookupIndex = { byId: new Map(), names: new Map(), aliases: new Map(),
    fallbackNames: new Map(), fallbackAliases: new Map() };
  function add(raw: string, card: CharacterCard, suffix: string, alias: boolean) {
    const key = nameKey(raw);
    if (!key) return;
    (alias ? index.aliases : index.names).set(key + suffix, card);
    if (suffix) (alias ? index.fallbackAliases : index.fallbackNames).set(key, card);
  }
  for (const card of cards) {
    index.byId.set(card.id, card);
    const qualifier = card.qualifier && normalizeCharacterQualifier(card.qualifier).toLocaleLowerCase();
    const suffix = qualifier ? '#' + qualifier : '';
    add(card.name, card, suffix, false);
    for (const alias of card.aliases) add(alias, card, suffix, true);
  }
  return index;
}

// Build inside the computed getter so Vue tracks edits to names, IDs, qualifiers and individual aliases.
export function createCharacterSnapshot(cards: CharacterCard[]): CharacterCard[] {
  Object.freeze(cards);
  snapshots.add(cards);
  indexes.set(cards, buildIndex(cards));
  return cards;
}

export function createCharacterIndex(cards: readonly CharacterCard[]): CharacterLookupIndex {
  return indexes.get(cards) ?? buildIndex(toRaw(cards));
}

function inlinePattern(index: CharacterLookupIndex): RegExp | undefined {
  if (index.inlineRegex) return index.inlineRegex;
  const names = new Set([...index.names.keys(), ...index.aliases.keys(),
    ...index.fallbackNames.keys(), ...index.fallbackAliases.keys()]);
  const patterns = [...names].sort((a, b) => b.length - a.length).map(name => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (name.includes('#')) return escaped + '(?![\\p{L}\\p{N}_#-])';
    return escaped + (/[A-Za-z0-9_]$/.test(name) ? '(?![A-Za-z0-9_#])' : '(?!#)');
  });
  if (patterns.length) index.inlineRegex = new RegExp('[@＠](' + patterns.join('|') + ')', 'giu');
  return index.inlineRegex;
}

export function findCharacterInIndex(index: CharacterLookupIndex, reference: string, cardId?: string): CharacterCard | undefined {
  if (cardId) return index.byId.get(cardId);
  if (reference.includes('#')) {
    const key = characterIdentityKey(parseCharacterReference(reference));
    return index.names.get(key) ?? index.aliases.get(key);
  }
  const key = nameKey(reference);
  return index.names.get(key) ?? index.fallbackNames.get(key) ?? index.aliases.get(key) ?? index.fallbackAliases.get(key);
}

export function findCharacter(cards: readonly CharacterCard[], reference: string, cardId?: string): CharacterCard | undefined {
  if (snapshots.has(cards)) return findCharacterInIndex(createCharacterIndex(cards), reference, cardId);
  const raw = toRaw(cards);
  if (cardId) {
    for (let i = raw.length - 1; i >= 0; i--) if (raw[i]!.id === cardId) return cards[i];
    return;
  }
  const { name, qualifier } = parseCharacterReference(reference);
  const key = name.toLocaleLowerCase(), suffix = qualifier.toLocaleLowerCase();
  if (!key || (reference.includes('#') && !suffix)) return;
  let qualifiedName: number | undefined, bareAlias: number | undefined, qualifiedAlias: number | undefined;
  for (let i = raw.length - 1; i >= 0; i--) {
    const card = raw[i]!;
    const group = card.qualifier && normalizeCharacterQualifier(card.qualifier);
    if (suffix && group?.toLocaleLowerCase() !== suffix) continue;
    if (nameKey(card.name) === key) {
      if (!group || suffix) return cards[i];
      qualifiedName ??= i;
    } else if (qualifiedName === undefined && bareAlias === undefined && card.aliases.some(alias => nameKey(alias) === key)) {
      if (!group || suffix) bareAlias = i;
      else qualifiedAlias ??= i;
    }
  }
  const match = qualifiedName ?? bareAlias ?? qualifiedAlias;
  return match === undefined ? undefined : cards[match];
}

function traitValue(value: { tags?: string; natural?: string } | undefined, mode: PromptMode): string {
  return mode === 'natural' ? value?.natural?.trim() || value?.tags?.trim() || '' : value?.tags?.trim() || value?.natural?.trim() || '';
}

export function expandCharacter(card: CharacterCard, dynamicOverride?: string, mode: PromptMode = 'tags',
  dynamicMode?: DynamicResolutionMode, suppressStatic = false): string {
  const traits = suppressStatic ? '' : traitValue(card.staticTraits, mode);
  if (dynamicMode === 'empty') return traits;
  const dynamic = dynamicOverride?.trim() || traitValue(card.defaultDynamic, mode);
  if (suppressStatic) return dynamic;
  const { body, textBlock } = splitTrailingTextBlock(dynamic);
  const prefix = traits && body.match(/^(In the [^:\r\n]+panel[^:\r\n]*:)\s*/i);
  const head = prefix ? `${prefix[1]} ${joinPromptParts(traits, body.slice(prefix[0].length))}` : joinPromptParts(traits, body);
  return textBlock ? [head, textBlock].filter(Boolean).join('\n') : head;
}

export function expandCharacterSlot(slot: DraftCharacterSlot, cards: CharacterCard[] | CharacterLookupIndex, mode: PromptMode, ledgerState?: VisualState): string {
  const index = Array.isArray(cards) ? createCharacterIndex(cards) : cards;
  return expandResolvedSlot(slot, findCharacterInIndex(index, slot.name, slot.cardId), index, mode, ledgerState);
}

function expandResolvedSlot(slot: DraftCharacterSlot, card: CharacterCard | undefined, index: CharacterLookupIndex,
  mode: PromptMode, ledgerState?: VisualState): string {
  if (slot.suppressStatic && slot.dynamicMode === 'empty') return '';
  if (slot.suppressStatic && slot.dynamicOverride?.trim()) return slot.dynamicOverride.trim();
  const resolved = ledgerState && (card || !slot.cardId) ? resolveCharacterDynamicFromLedger(ledgerState, card ?? slot.name, mode,
    slot.dynamicOverride, slot.dynamicMode, index) : undefined;
  const dynamicMode = resolved?.mode ?? slot.dynamicMode;
  const dynamic = resolved?.mode === 'resolved' ? resolved.text : slot.dynamicOverride;
  if (card) return expandCharacter(card, dynamic, mode, dynamicMode, slot.suppressStatic);
  if (slot.suppressStatic) return dynamicMode === 'empty' ? '' : dynamic?.trim() ?? '';
  return dynamicMode === 'empty' ? slot.name : dynamic?.trim() || slot.name;
}

export function expandInlineCharacters(text: string, cards: CharacterCard[] | CharacterLookupIndex, mode: PromptMode,
  slots: DraftCharacterSlot[] = [], expanded = new Set<string>(), ledgerState?: VisualState,
  subjectDirectives?: ReadonlyMap<DraftCharacterSlot, string>, collectedTextBlocks?: string[]): string {
  if (!/[@＠]/.test(text)) return text;
  const index = Array.isArray(cards) ? createCharacterIndex(cards) : cards;
  const pattern = inlinePattern(index);
  if (!pattern) return text;
  const slotsById = new Map<string, DraftCharacterSlot>();
  const missingRefs = new Set<string>();
  for (const slot of slots) {
    const id = findCharacterInIndex(index, slot.name, slot.cardId)?.id;
    if (id && !slotsById.has(id)) slotsById.set(id, slot);
    if (!id && slot.cardId) missingRefs.add(nameKey(slot.name));
  }
  return text.replace(pattern, (match, name: string) => {
    const card = findCharacterInIndex(index, name);
    if (!card || (!slotsById.has(card.id) && missingRefs.has(nameKey(name)))) return match;
    if (expanded.has(card.id)) return mode === 'natural' ? card.name : '';
    expanded.add(card.id);
    const slot = slotsById.get(card.id);
    const traits = expandResolvedSlot(slot ?? { name, cardId: card.id }, card, index, mode, ledgerState);
    const directive = slot && subjectDirectives?.get(slot);
    if (!collectedTextBlocks) return appendBeforeTrailingText(traits, directive);
    const { body, textBlock } = splitTrailingTextBlock(traits);
    if (textBlock) collectedTextBlocks.push(textBlock);
    return joinPromptParts(body, directive);
  });
}
