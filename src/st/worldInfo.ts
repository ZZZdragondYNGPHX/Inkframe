import { normalizeCharacterName, normalizeCharacterQualifier } from '../core/charExpand';
import { worldInfoEntries } from '../core/characterImport';
import { isVisibleMessage } from '../core/continuity';
import { cleanMessageText } from '../core/textCleaner';
import { isRecord } from '../core/promptProtocol';
import type { StSourceBook, StSourceCatalog, StSourceEntry, TextCleaningConfig } from '../core/types';
import { getStContext, getStHeaders } from './context';
import type { STCharacter, STContext } from './types';

function localSources(context: STContext) {
  const cards: STCharacter[] = [];
  const warnings: string[] = [];
  const group = context.groupId && context.groups?.find(group => String(group.id) === String(context.groupId));
  if (context.groupId) {
    const byAvatar = new Map(context.characters?.map(card => [card.avatar, card]));
    for (const avatar of new Set(group ? group.members : [])) {
      const member = byAvatar.get(avatar);
      if (member) cards.push(member);
      else warnings.push('未找到群成员角色卡：' + avatar);
    }
    if (!group) warnings.push('无法读取当前群聊成员');
  } else if (context.characterId != null && context.characterId !== '') {
    const card = context.characters?.[Number(context.characterId)];
    if (card) cards.push(card);
    else warnings.push('无法读取当前角色卡');
  }
  const sources = cards.map((card, i) => {
    const entries = worldInfoEntries(card, card.name);
    for (const entry of entries) {
      if (group && entry.sourceType === 'character_card') entry.sourceType = 'group_member';
      entry.id = 'local:' + i + ':' + entry.id;
    }
    return { card, entries };
  });
  return { sources, group, warnings };
}

export async function fetchStWorldInfoBook(worldName: string, context = getStContext(), signal?: AbortSignal): Promise<StSourceEntry[]> {
  signal?.throwIfAborted();
  const response = await fetch('/api/worldinfo/get', { method: 'POST', headers: getStHeaders(context),
    body: JSON.stringify({ name: worldName }), signal });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const data: unknown = await response.json();
  signal?.throwIfAborted();
  return worldInfoEntries(data, worldName);
}

function worldNames(value: unknown): string[] {
  return (Array.isArray(value) ? value : [value]).map(name => typeof name === 'string' ? name.trim() : '').filter(Boolean);
}

export async function collectCurrentStCharacterSources(context = getStContext(), signal?: AbortSignal): Promise<StSourceCatalog> {
  signal?.throwIfAborted();
  const { sources, group, warnings } = localSources(context);
  const books: StSourceBook[] = [];
  const cardEntries = sources.flatMap(({ entries }) => entries.filter(entry =>
    entry.sourceType === 'character_card' || entry.sourceType === 'group_member'));
  const card = sources[0]?.card;
  if (card && cardEntries.length) {
    books.push({
      id: group ? 'bound:group-cards' : 'bound:card:' + (card.avatar || '0'),
      category: 'bound', kind: 'character_card', loaded: true, entries: cardEntries,
      name: group ? (group.name ? group.name + '（群成员角色卡）' : '群成员角色卡') : card.name || '当前角色卡',
      relationLabel: group ? `群成员 · ${cardEntries.length} 张` : '当前角色卡',
    });
  }

  const worlds = new Map<string, 'character' | 'chat'>();
  for (const { card } of sources) {
    for (const name of worldNames(card.data?.extensions?.world)) worlds.set(name, 'character');
  }
  for (const name of worldNames(context.chatMetadata?.world_info)) {
    if (!worlds.has(name)) worlds.set(name, 'chat');
  }
  const boundKeys = new Set<string>();
  const entryKey = (entry: StSourceEntry) => {
    const label = entry.syntheticTitle ? '' : entry.title.trim().toLocaleLowerCase();
    const keys = [...new Set(entry.keys.map(k => k.trim().toLocaleLowerCase()).filter(Boolean))].sort().join('\u001f');
    return label + '\0' + keys + '\0' + entry.content.replace(/\r\n?/g, '\n').trim();
  };
  for (const [name, relation] of worlds) {
    const book: StSourceBook = { id: 'world:' + name, name, worldName: name, category: 'bound', kind: 'world_info',
      relationLabel: relation === 'character' ? '角色卡绑定' : '聊天绑定', loaded: false, entries: [] };
    try {
      book.entries = await fetchStWorldInfoBook(name, context, signal);
      book.loaded = true;
      if (!book.entries.length) warnings.push('世界书「' + name + '」中没有可用条目');
      for (const entry of book.entries) {
        if (entry.sourceType === 'world_info') boundKeys.add(entryKey(entry));
      }
    } catch (error) {
      signal?.throwIfAborted();
      if (error instanceof Error && error.name === 'AbortError') throw error;
      book.error = '未能读取世界书「' + name + '」' + (error instanceof Error && /^HTTP \d+$/.test(error.message) ? ' ' + error.message : '');
      warnings.push(book.error);
    }
    books.push(book);
  }

  const priorEmbeddedKeys = new Set<string>();
  for (const [i, { card, entries }] of sources.entries()) {
    const embedded = entries.filter(entry => entry.sourceType === 'embedded_lorebook');
    const remaining = embedded.filter(entry => {
      const key = entryKey(entry);
      return !boundKeys.has(key) && !priorEmbeddedKeys.has(key);
    });
    for (const entry of remaining) priorEmbeddedKeys.add(entryKey(entry));
    if (!remaining.length) continue;
    const dedupedCount = embedded.length - remaining.length;
    const book = card.data?.character_book ?? ('character_book' in card && card.character_book);
    const name = isRecord(book) && typeof book.name === 'string' && book.name.trim();
    books.push({ id: 'embedded:' + (card.avatar || i), category: 'bound', kind: 'embedded_lorebook',
      name: name || (card.name ? card.name + ' · 内嵌世界书' : '内嵌世界书'),
      relationLabel: dedupedCount ? '内嵌世界书（已去重）' : '内嵌世界书', dedupedCount, loaded: true, entries: remaining });
  }

  for (const name of new Set(worldNames(context.world_names))) {
    if (worlds.has(name)) continue;
    books.push({ id: 'world:' + name, name, worldName: name, category: 'global', kind: 'world_info',
      relationLabel: '全局世界书', loaded: false, entries: [] });
  }
  const entries = books.flatMap(book => book.category === 'bound' && book.loaded ? book.entries : []);
  const suggestedQualifier = normalizeCharacterQualifier((group && group.name) || worlds.keys().next().value || card?.name);
  return { books, entries, suggestedQualifier, warnings };
}

export function collectRecentChatContextForCharacter(targetName: string, context = getStContext(), maxMessages = 12,
  sources = localSources(context).sources.flatMap(source => source.entries), textCleaning?: TextCleaningConfig, anchorMessageId?: number): string {
  const name = normalizeCharacterName(targetName).toLocaleLowerCase();
  if (!name) return '';
  const matches = (value: string) => value.toLocaleLowerCase().includes(name);
  const relevant = sources.filter(entry => matches(entry.title) || entry.keys.some(matches) || (entry.recommended && matches(entry.content)));
  const notes = relevant.map(entry => entry.title + '\n' + entry.content).join('\n\n').slice(0, 4800);
  const chat = context.chat ?? [];
  function lineAt(i: number): string {
    const message = chat[i];
    if (!isVisibleMessage(message)) return '';
    const body = cleanMessageText(message.mes, textCleaning).cleanedText.trim();
    return body && (message.name ? message.name + '：' : '') + body;
  }
  function windowFrom(start: number, step: 1 | -1, count: number): string[] {
    const lines: string[] = [];
    for (let i = start; i >= 0 && i < chat.length && lines.length < count; i += step) {
      const line = lineAt(i);
      if (line) lines.push(line);
    }
    return step < 0 ? lines.reverse() : lines;
  }
  let recent: string;
  if (anchorMessageId !== undefined && Number.isInteger(anchorMessageId) && anchorMessageId >= 0 && anchorMessageId < chat.length) {
    const target = lineAt(anchorMessageId);
    // Keep the entire triggering message even when it alone exceeds the usual dialogue budget.
    const remaining = Math.max(0, 3200 - target.length - 2);
    const before = windowFrom(anchorMessageId - 1, -1, 4).join('\n');
    const after = windowFrom(anchorMessageId + 1, 1, 1).join('\n');
    const right = after.slice(0, Math.max(Math.floor(remaining / 5), remaining - before.length)).replace(/[\ud800-\udbff]$/, '');
    const left = before.slice(Math.max(0, before.length - (remaining - right.length))).replace(/^[\udc00-\udfff]/, '');
    recent = [left, target, right].filter(Boolean).join('\n');
  } else recent = windowFrom(chat.length - 1, -1, maxMessages).join('\n').slice(-3200);
  return [notes, recent].filter(Boolean).join('\n\n');
}
