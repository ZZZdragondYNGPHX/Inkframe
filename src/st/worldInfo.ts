import { normalizeCharacterName, normalizeCharacterQualifier } from '../core/charExpand';
import { worldInfoEntries } from '../core/characterImport';
import { isVisibleMessage } from '../core/continuity';
import { cleanMessageText } from '../core/textCleaner';
import type { StSourceEntry, TextCleaningConfig } from '../core/types';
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
  const worlds = new Set<string>();
  const addWorld = (value: unknown) => {
    if (typeof value === 'string' && value.trim()) worlds.add(value.trim());
  };
  const entries: StSourceEntry[] = [];
  for (const [i, card] of cards.entries()) {
    addWorld(card.data?.extensions?.world);
    for (const entry of worldInfoEntries(card, card.name)) {
      if (group && entry.sourceType === 'character_card') entry.sourceType = 'group_member';
      entry.id = (card.avatar || i) + ':' + entry.id;
      entries.push(entry);
    }
  }
  const linked = context.chatMetadata?.world_info;
  if (Array.isArray(linked)) linked.forEach(addWorld);
  else addWorld(linked);
  const suggestedQualifier = normalizeCharacterQualifier((group && group.name) || [...worlds][0] || cards[0]?.name);
  return { entries, worlds, suggestedQualifier, warnings };
}

export async function collectCurrentStCharacterSources(context = getStContext(), signal?: AbortSignal) {
  const { entries, worlds, suggestedQualifier, warnings } = localSources(context);
  for (const name of worlds) {
    signal?.throwIfAborted();
    try {
      const response = await fetch('/api/worldinfo/get', { method: 'POST', headers: getStHeaders(context),
        body: JSON.stringify({ name }), signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data: unknown = await response.json();
      signal?.throwIfAborted();
      const linked = worldInfoEntries(data, name);
      if (!linked.length) warnings.push('世界书「' + name + '」中没有可用条目');
      entries.push(...linked);
    } catch (error) {
      signal?.throwIfAborted();
      warnings.push('未能读取世界书「' + name + '」' + (error instanceof Error && /^HTTP \d+$/.test(error.message) ? ' ' + error.message : ''));
    }
  }
  return { entries, suggestedQualifier, warnings };
}

export function collectRecentChatContextForCharacter(targetName: string, context = getStContext(), maxMessages = 12,
  sources = localSources(context).entries, textCleaning?: TextCleaningConfig, anchorMessageId?: number): string {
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
