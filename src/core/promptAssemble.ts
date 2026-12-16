import { DEFAULT_SIZE_DIMENSIONS, type CharacterCard, type DraftCharacterSlot, type FinalPromptSnapshot, type ImageDimensions,
  type LlmPromptPreset, type ModelProfile, type PromptDraft, type PromptMode, type SizePreset, type StylePreset, type VisualState } from './types';
import { isNativeMangaPreset, NAI_V5_HEAVY_UC } from './presets';
import { appendBeforeTrailingText, expandCharacterSlot, expandInlineCharacters, createCharacterIndex, findCharacterInIndex, joinPromptParts,
  resolveEffectiveCharacters, splitTrailingTextBlock } from './charExpand';
import { compileDirectorDirectives, matchSubjects, resolveEffectiveNaiModel, resolveShotCharCenters } from './director';

export { NAI_V5_HEAVY_UC } from './presets';

export function resolveDimensions(size: SizePreset, customWidth?: number, customHeight?: number): ImageDimensions {
  if (size !== 'custom') return { ...DEFAULT_SIZE_DIMENSIONS[size] };
  const clamp = (value: number | undefined) => Math.max(64, Math.min(2048, Math.floor((Number.isFinite(value) ? value! : 1024) / 64) * 64));
  return { width: clamp(customWidth), height: clamp(customHeight) };
}

function newSceneDirectives(scene: string, mode: PromptMode, existing: string): string {
  const text = existing.toLowerCase();
  const tags = mode === 'tags';
  const seen = new Set(tags ? text.split(/[,，]/).map(tag => tag.trim()) : []);
  const parts = scene.split(tags ? /[,，]/ : /(?<=[.!?。！？])\s+/);
  return parts.map(part => part.trim()).filter(part => {
    const key = part.toLowerCase();
    if (!key || seen.has(key) || (!tags && text.includes(key))) return false;
    seen.add(key);
    return true;
  }).join(tags ? ', ' : ' ');
}

function splitPromptTerms(text: string): string[] {
  const terms: string[] = [];
  let start = 0;
  // Consume a whole numeric weight group before looking for the next separator.
  for (const match of text.matchAll(/(?<![\d.])-?(?:\d+(?:\.\d+)?|\.\d+)::[\s\S]*?::|[,，]/g)) {
    if (match[0].length > 1) continue;
    terms.push(text.slice(start, match.index).trim());
    start = match.index! + 1;
  }
  terms.push(text.slice(start).trim());
  return terms.filter(Boolean);
}

function mergeNegativeTags(sources: string[], existing = ''): string {
  const seen = new Set(splitPromptTerms(existing).map(term => term.toLowerCase()));
  return sources.flatMap(splitPromptTerms).filter(term => {
    const key = term.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join(', ');
}

function mergeSceneNegative(styleNegative: string, sceneNegative?: string): string {
  if (!sceneNegative?.trim()) return styleNegative;
  const added = mergeNegativeTags([sceneNegative], styleNegative);
  return added ? joinPromptParts(styleNegative, added) : styleNegative;
}

type MangaPreset = Pick<LlmPromptPreset, 'id' | 'systemRules'>;

export function isMultiPanelDraft(draft: Pick<PromptDraft, 'basePrompt' | 'nlPrompt' | 'characters'>, preset?: MangaPreset): boolean {
  if (isNativeMangaPreset(preset)) return true;
  const { body } = splitTrailingTextBlock(draft.basePrompt);
  return /\b(?:manga page|irregular panels|[234]koma|panel layout)\b/i.test([body, draft.nlPrompt].join('\n')) ||
    draft.characters.some(slot => /^In the [^:\r\n]+panel/i.test(slot.dynamicOverride?.trim() ?? ''));
}

export function assemblePrompt(draft: PromptDraft, profile: ModelProfile, style: StylePreset,
  globalCharacters: CharacterCard[] = [], chatCharacters: CharacterCard[] = [], options?: { ledgerState?: VisualState; llmPreset?: MangaPreset; enabledGlobalQualifiers?: string[] }): FinalPromptSnapshot {
  const effective = !chatCharacters.length && options?.enabledGlobalQualifiers === undefined ? globalCharacters
    : resolveEffectiveCharacters(globalCharacters, chatCharacters, options?.enabledGlobalQualifiers);
  const index = createCharacterIndex(effective);
  const ledger = options?.ledgerState;
  const columns = profile.backendType === 'nai' && profile.naiParams?.useCharCaptions;
  const medium = profile.backendType === 'nai' && resolveEffectiveNaiModel(profile, draft.shot) === 'nai-diffusion-5-full-medium';
  const seen = new Set<string>();
  const slotKey = (slot: DraftCharacterSlot) => slot.cardId || findCharacterInIndex(index, slot.name)?.id || slot.name.toLocaleLowerCase();
  const uniqueSlots = draft.characters.filter(slot => {
    const id = JSON.stringify([slotKey(slot), slot.slotId, slot.dynamicOverride?.trim() ?? '',
      slot.dynamicMode ?? '', slot.negative?.trim() ?? '', slot.suppressStatic ?? false,
      slot.center ? `${slot.center.x},${slot.center.y}` : '']);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const coords = columns ? resolveShotCharCenters(uniqueSlots, draft.shot, profile) : undefined;
  const slots = uniqueSlots.slice(0, coords?.centers.length ?? 0);
  const expanded = new Set(slots.map(slotKey));
  const { sceneDirectives, subjectDirectives, subjectNegativeDirectives } = compileDirectorDirectives(draft.shot, profile.promptMode, profile.backendType,
    { usesNativeCoords: Boolean(coords?.useCoords) });
  const textDirectives = coords?.useCoords && slots.length < uniqueSlots.length
    ? compileDirectorDirectives(draft.shot, profile.promptMode, profile.backendType, { usesNativeCoords: false }).subjectDirectives
    : subjectDirectives;
  const directives = new Map<DraftCharacterSlot, string>();
  const subjects = matchSubjects(uniqueSlots, draft.shot?.subjects ?? []);
  subjects.forEach((subject, i) => {
    if (subject) directives.set(uniqueSlots[i]!, (i < slots.length ? subjectDirectives : textDirectives)[subject.slotId]!);
  });
  const slotNegative = (slot: DraftCharacterSlot, i: number) => {
    if (medium) return '';
    const subject = subjects[i];
    const directive = subject && subjectNegativeDirectives[subject.slotId];
    const negative = slot.negative?.trim() ?? '';
    return directive ? mergeNegativeTags([negative, directive]) : negative;
  };
  const expandSlot = (slot: DraftCharacterSlot) => {
    const traits = expandCharacterSlot(slot, index, profile.promptMode, ledger);
    return appendBeforeTrailingText(traits, directives.get(slot));
  };
  // Tag directives stay beside their subject. Complete sentences must not split an inline reference from its verb.
  const tags = profile.promptMode === 'tags';
  const { body, textBlock } = splitTrailingTextBlock(draft.basePrompt);
  const allTextBlocks = textBlock ? [textBlock] : [];
  const base = expandInlineCharacters(body, index, profile.promptMode, uniqueSlots, expanded, ledger,
    tags ? directives : undefined, allTextBlocks);
  const appended = uniqueSlots.map((slot, i) => {
    // Inline expansion covers only the first slot for a card, never its other panels.
    const wasExpanded = expanded.delete(slotKey(slot));
    if (i < slots.length) return;
    if (wasExpanded) return tags ? undefined : directives.get(slot);
    const traits = expandCharacterSlot(slot, index, profile.promptMode, ledger);
    const { body, textBlock } = splitTrailingTextBlock(traits);
    if (textBlock) allTextBlocks.push(textBlock);
    return joinPromptParts(body, directives.get(slot));
  });
  const suffix = allTextBlocks.length ? splitPromptTerms(style.positiveSuffix).filter(term => term.toLowerCase() !== 'no text').join(', ')
    : style.positiveSuffix;
  const main = joinPromptParts(base, ...appended);
  const scene = sceneDirectives && newSceneDirectives(sceneDirectives, profile.promptMode,
    joinPromptParts(style.positivePrefix, main, suffix));
  const prefixBody = joinPromptParts(style.positivePrefix, main, scene, suffix);
  const styleNegative = !medium && draft.negativeOverride === undefined && isMultiPanelDraft(draft, options?.llmPreset)
    ? splitPromptTerms(style.negativePrompt).filter(term => term.toLowerCase() !== 'multiple views').join(', ')
    : style.negativePrompt;
  const nl = draft.nlPrompt === undefined ? undefined : expandInlineCharacters(draft.nlPrompt, index, 'natural', uniqueSlots, undefined, ledger);
  return {
    positive: [prefixBody, ...allTextBlocks].filter(Boolean).join('\n'),
    nl,
    negative: medium ? NAI_V5_HEAVY_UC : draft.negativeOverride !== undefined ? draft.negativeOverride
      : mergeSceneNegative(styleNegative, draft.sceneNegative),
    charCaptions: coords ? slots.map((slot, i) => ({
      positive: expandSlot(slot), negative: slotNegative(slot, i),
      ...(coords.useCoords ? { center: coords.centers[i] } : {}),
    })) : undefined,
  };
}
