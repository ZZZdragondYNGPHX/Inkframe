import { DEFAULT_SIZE_DIMENSIONS, type CharacterCard, type DraftCharacterSlot, type FinalPromptSnapshot, type ImageDimensions,
  type ModelProfile, type PromptDraft, type PromptMode, type SizePreset, type StylePreset, type VisualState } from './types';
import { expandCharacterSlot, expandInlineCharacters, findCharacter, joinPromptParts, mergeCharacterCards } from './charExpand';
import { compileDirectorDirectives, matchSubjects, resolveEffectiveNaiModel, resolveShotCharCenters } from './director';

/** Official Heavy V5 Full UC: https://docs.novelai.net/en/image/undesiredcontent/ */
export const NAI_V5_HEAVY_UC = 'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page';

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

export function assemblePrompt(draft: PromptDraft, profile: ModelProfile, style: StylePreset,
  globalCharacters: CharacterCard[] = [], chatCharacters: CharacterCard[] = [], options?: { ledgerState?: VisualState }): FinalPromptSnapshot {
  const cards = mergeCharacterCards(globalCharacters, chatCharacters);
  const ledger = options?.ledgerState;
  const columns = profile.backendType === 'nai' && profile.naiParams?.useCharCaptions;
  const medium = profile.backendType === 'nai' && resolveEffectiveNaiModel(profile, draft.shot) === 'nai-diffusion-5-full-medium';
  const seen = new Set<string>();
  const slotKey = (slot: DraftCharacterSlot) => findCharacter(cards, slot.name, slot.cardId)?.id ?? slot.name.toLocaleLowerCase();
  const uniqueSlots = draft.characters.filter(slot => {
    const id = slotKey(slot);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  const coords = columns ? resolveShotCharCenters(uniqueSlots, draft.shot, profile) : undefined;
  const slots = uniqueSlots.slice(0, coords?.centers.length ?? 0);
  const expanded = new Set(slots.map(slotKey));
  const { sceneDirectives, subjectDirectives } = compileDirectorDirectives(draft.shot, profile.promptMode, profile.backendType,
    { usesNativeCoords: Boolean(coords?.useCoords) });
  const textDirectives = coords?.useCoords && slots.length < uniqueSlots.length
    ? compileDirectorDirectives(draft.shot, profile.promptMode, profile.backendType, { usesNativeCoords: false }).subjectDirectives
    : subjectDirectives;
  const directives = new Map<DraftCharacterSlot, string>();
  if (draft.shot) matchSubjects(uniqueSlots, draft.shot.subjects).forEach((subject, i) => {
    if (subject) directives.set(uniqueSlots[i]!, (i < slots.length ? subjectDirectives : textDirectives)[subject.slotId]!);
  });
  const expandSlot = (slot: DraftCharacterSlot) => {
    const traits = expandCharacterSlot(slot, cards, profile.promptMode, ledger);
    const directive = directives.get(slot);
    return directive ? joinPromptParts(traits, directive) : traits;
  };
  // Tag directives stay beside their subject. Complete sentences must not split an inline reference from its verb.
  const tags = profile.promptMode === 'tags';
  const base = expandInlineCharacters(draft.basePrompt, cards, profile.promptMode, uniqueSlots, expanded, ledger, tags ? directives : undefined);
  const appended = uniqueSlots.slice(slots.length).map(slot => {
    if (!expanded.has(slotKey(slot))) return expandSlot(slot);
    return tags ? undefined : directives.get(slot);
  });
  const main = joinPromptParts(base, ...appended);
  const scene = sceneDirectives && newSceneDirectives(sceneDirectives, profile.promptMode,
    joinPromptParts(style.positivePrefix, main, style.positiveSuffix));
  const nl = draft.nlPrompt === undefined ? undefined : expandInlineCharacters(draft.nlPrompt, cards, 'natural', uniqueSlots, undefined, ledger);
  return {
    positive: joinPromptParts(style.positivePrefix, main, scene, style.positiveSuffix),
    nl,
    negative: medium ? NAI_V5_HEAVY_UC : draft.negativeOverride !== undefined ? draft.negativeOverride : style.negativePrompt,
    charCaptions: coords ? slots.map((slot, i) => ({
      positive: expandSlot(slot), negative: medium ? '' : slot.negative?.trim() ?? '',
      ...(coords.useCoords ? { center: coords.centers[i] } : {}),
    })) : undefined,
  };
}
