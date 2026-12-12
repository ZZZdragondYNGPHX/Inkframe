import { resolveCharacterDynamicFromLedger } from './continuity';
import type { CharacterCard, DraftCharacterSlot, DynamicResolutionMode, PromptMode, VisualState } from './types';

export function joinPromptParts(...parts: Array<string | undefined>): string {
  return parts.map(part => part?.trim().replace(/^[,，\s]+|[,，\s]+$/g, '').replace(/(?:[,，]\s*){2,}/g, ', ') ?? '').filter(Boolean).join(', ');
}

export function mergeCharacterCards(global: CharacterCard[], chat: CharacterCard[] = []): CharacterCard[] {
  const result = [...global];
  for (const card of chat) {
    const name = card.name.trim().toLocaleLowerCase();
    const remaining = result.filter(old => old.id !== card.id && old.name.trim().toLocaleLowerCase() !== name);
    result.splice(0, result.length, ...remaining, card);
  }
  return result;
}

export function findCharacter(cards: CharacterCard[], reference: string, cardId?: string): CharacterCard | undefined {
  const normalized = reference.replace(/^@/, '').trim().toLocaleLowerCase();
  return (cardId ? cards.find(card => card.id === cardId) : undefined) ?? cards.find(card =>
    [card.name, ...card.aliases].some(name => name.toLocaleLowerCase() === normalized));
}

function traitValue(value: { tags?: string; natural?: string } | undefined, mode: PromptMode): string {
  return mode === 'natural' ? value?.natural?.trim() || value?.tags?.trim() || '' : value?.tags?.trim() || value?.natural?.trim() || '';
}

export function expandCharacter(card: CharacterCard, dynamicOverride?: string, mode: PromptMode = 'tags',
  dynamicMode?: DynamicResolutionMode): string {
  const traits = traitValue(card.staticTraits, mode);
  if (dynamicMode === 'empty') return traits;
  return joinPromptParts(traits, dynamicOverride?.trim() || traitValue(card.defaultDynamic, mode));
}

export function expandCharacterSlot(slot: DraftCharacterSlot, cards: CharacterCard[], mode: PromptMode, ledgerState?: VisualState): string {
  const card = findCharacter(cards, slot.name, slot.cardId);
  const resolved = ledgerState && resolveCharacterDynamicFromLedger(ledgerState, card ?? slot.name, mode,
    slot.dynamicOverride, slot.dynamicMode, cards);
  const dynamicMode = resolved?.mode ?? slot.dynamicMode;
  const dynamic = resolved?.mode === 'resolved' ? resolved.text : slot.dynamicOverride;
  if (card) return expandCharacter(card, dynamic, mode, dynamicMode);
  return dynamicMode === 'empty' ? slot.name : dynamic?.trim() || slot.name;
}

export function expandInlineCharacters(text: string, cards: CharacterCard[], mode: PromptMode,
  slots: DraftCharacterSlot[] = [], expanded = new Set<string>(), ledgerState?: VisualState,
  subjectDirectives?: ReadonlyMap<DraftCharacterSlot, string>): string {
  const names = cards.flatMap(card => [card.name, ...card.aliases]).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!names.length) return text;
  const pattern = new RegExp('@(' + names.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (/[A-Za-z0-9_]$/.test(name) ? '(?![A-Za-z0-9_])' : '')).join('|') + ')', 'gi');
  return text.replace(pattern, (_match, name: string) => {
    const card = findCharacter(cards, name)!;
    if (expanded.has(card.id)) return mode === 'natural' ? card.name : '';
    expanded.add(card.id);
    const slot = slots.find(item => findCharacter(cards, item.name, item.cardId)?.id === card.id);
    const traits = expandCharacterSlot(slot ?? { name, cardId: card.id }, cards, mode, ledgerState);
    const directive = slot && subjectDirectives?.get(slot);
    return directive ? joinPromptParts(traits, directive) : traits;
  });
}
