import { DEFAULT_SIZE_DIMENSIONS, type CharacterCard, type FinalPromptSnapshot, type ImageDimensions, type ModelProfile, type PromptDraft, type SizePreset, type StylePreset } from './types';
import { expandCharacterSlot, expandInlineCharacters, findCharacter, joinPromptParts, mergeCharacterCards } from './charExpand';

/** Official Heavy V5 Full UC: https://docs.novelai.net/en/image/undesiredcontent/ */
export const NAI_V5_HEAVY_UC = 'lowres, artistic error, film grain, scan artifacts, worst quality, bad quality, jpeg artifacts, very displeasing, chromatic aberration, dithering, halftone, screentone, multiple views, logo, too many watermarks, negative space, blank page';

export function resolveDimensions(size: SizePreset, customWidth?: number, customHeight?: number): ImageDimensions {
  if (size !== 'custom') return { ...DEFAULT_SIZE_DIMENSIONS[size] };
  const clamp = (value: number | undefined) => Math.max(64, Math.min(2048, Math.floor((Number.isFinite(value) ? value! : 1024) / 64) * 64));
  return { width: clamp(customWidth), height: clamp(customHeight) };
}

export function assemblePrompt(draft: PromptDraft, profile: ModelProfile, style: StylePreset,
  globalCharacters: CharacterCard[] = [], chatCharacters: CharacterCard[] = []): FinalPromptSnapshot {
  const cards = mergeCharacterCards(globalCharacters, chatCharacters);
  const columns = profile.backendType === 'nai' && profile.naiParams?.useCharCaptions;
  const medium = profile.backendType === 'nai' && profile.naiParams?.model === 'nai-diffusion-5-full-medium';
  const expanded = new Set<string>();
  const uniqueSlots = draft.characters.filter(slot => {
    const id = findCharacter(cards, slot.name, slot.cardId)?.id ?? slot.name.toLocaleLowerCase();
    if (expanded.has(id)) return false;
    expanded.add(id);
    return true;
  });
  if (!columns) expanded.clear();
  const base = expandInlineCharacters(draft.basePrompt, cards, profile.promptMode, uniqueSlots, expanded);
  const captions = uniqueSlots.map(slot => ({ positive: expandCharacterSlot(slot, cards, profile.promptMode), negative: medium ? '' : slot.negative?.trim() ?? '' }));
  const appended = columns ? [] : uniqueSlots.filter(slot => {
    const id = findCharacter(cards, slot.name, slot.cardId)?.id ?? slot.name.toLocaleLowerCase();
    if (expanded.has(id)) return false;
    expanded.add(id);
    return true;
  }).map(slot => expandCharacterSlot(slot, cards, profile.promptMode));
  const nl = draft.nlPrompt === undefined ? undefined : expandInlineCharacters(draft.nlPrompt, cards, 'natural', uniqueSlots);
  return {
    positive: joinPromptParts(style.positivePrefix, joinPromptParts(base, ...appended), style.positiveSuffix),
    nl,
    negative: medium ? NAI_V5_HEAVY_UC : draft.negativeOverride !== undefined ? draft.negativeOverride : style.negativePrompt,
    charCaptions: columns ? captions.slice(0, profile.naiParams!.model.startsWith('nai-diffusion-5-') ? 22 : 6) : undefined,
  };
}
