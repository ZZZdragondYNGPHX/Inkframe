import { findDuplicateNameGroups, formatCharacterRef, normalizeCharacterName } from './charExpand';
import type { CharacterCard, VisualState } from './types';

interface Node {
  next: Map<string, Node>;
  fail?: Node;
  key?: string;
}

// Scan backwards so each start offset gets the longest match, including any qualifier.
// Failure links keep the scan linear even for long runs of shared prefixes.
function mentioned(cards: readonly CharacterCard[], text: string): Set<CharacterCard> {
  const root: Node = { next: new Map() };
  const groups = new Map<string, CharacterCard[]>();
  for (const card of cards) {
    for (const raw of [card.name, ...card.aliases]) {
      const name = normalizeCharacterName(raw);
      if (!name) continue;
      const ref = formatCharacterRef({ name, qualifier: card.qualifier }).slice(1);
      for (const key of (ref === name ? [name] : [name, ref]).map(value => value.toLocaleLowerCase())) {
        const group = groups.get(key);
        if (group) { group.push(card); continue; }
        groups.set(key, [card]);
        let node = root;
        for (let i = key.length - 1; i >= 0; i--) {
          const c = key[i]!;
          if (!node.next.has(c)) node.next.set(c, { next: new Map() });
          node = node.next.get(c)!;
        }
        node.key = key;
      }
    }
  }
  const queue = [root];
  for (const node of queue) {
    for (const [c, child] of node.next) {
      let fallback = node.fail;
      while (fallback && !fallback.next.has(c)) fallback = fallback.fail;
      child.fail = fallback?.next.get(c) ?? root;
      child.key ??= child.fail.key;
      queue.push(child);
    }
  }
  const source = text.toLocaleLowerCase();
  const matches: Array<string | undefined> = [];
  let node = root;
  for (let i = source.length - 1; i >= 0; i--) {
    const c = source[i]!;
    while (node.fail && !node.next.has(c)) node = node.fail;
    node = node.next.get(c) ?? root;
    matches[i] = node.key;
  }
  const found = new Set<CharacterCard>();
  for (let i = 0; i < source.length; i++) {
    const key = matches[i];
    if (!key) continue;
    for (const card of groups.get(key) ?? []) found.add(card);
    groups.delete(key);
    i += key.length - 1;
  }
  return found;
}

export function characterRoster(cards: readonly CharacterCard[], text: string, state?: VisualState, chatIds?: ReadonlySet<string>) {
  const duplicates = findDuplicateNameGroups(cards);
  let selected = cards;
  if (cards.length > 24) {
    const hits = mentioned(cards, text);
    const result = new Set(hits);
    if (state) for (const card of cards) {
      if (state.characters['char:' + card.id] || state.characters['char:' + card.name.toLocaleLowerCase()]) result.add(card);
    }
    if (chatIds) for (const card of cards) if (chatIds.has(card.id)) result.add(card);
    selected = [...result].slice(0, 36);
  }
  return selected.map(card => ({
    card,
    ref: card.qualifier || duplicates.has(normalizeCharacterName(card.name).toLocaleLowerCase()) ? formatCharacterRef(card) : undefined,
  }));
}
