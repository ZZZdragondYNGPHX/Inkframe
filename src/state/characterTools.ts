import { toRaw } from 'vue';
import { BackendQueue } from '../backends/queue';
import { normalizeCharacterName } from '../core/charExpand';
import { applyCharacterImportPlan, assertCharacterContentSafe, buildCharacterExtractMessages, buildFandomCharacterMessages, buildTraitConvertMessages,
  chunkSourceTexts, mergeCandidateBatch, parseExtractedCharactersResponse, parseFandomNameList, parseTraitConvertResponse, serializeCharacterPack } from '../core/characterImport';
import type { CharacterCard, CharacterDraftCandidate, CharacterImportConflictMode, LlmMessage } from '../core/types';
import { getChatId, getStContext } from '../st/context';
import { assertNoInlineAudio } from '../st/files';
import { generateLlmPrompt } from '../st/llmProxy';
import { collectCurrentStCharacterSources, collectRecentChatContextForCharacter } from '../st/worldInfo';
import { addDebugLog, updateDebugLog } from './debugLog';
import { llmSecretKey } from './pipelineContract';
import { assertNoSecrets } from './secrets';
import { activeChatIdRef, chatSettings, enqueueChatMetadataTransaction, readVerifiedConnectionSecret, saveChatSettings, saveSettings,
  settings, validateCharacterCardInput, validateChatSettings } from './settings';

const queue = new BackendQueue('character', 2);

async function request<T>(label: string, messages: LlmMessage[], parse: (raw: string) => T, signal?: AbortSignal): Promise<T> {
  signal?.throwIfAborted();
  const selected = settings.llmConnections.find(item => item.id === settings.activeLlmConnectionId);
  if (!selected) throw new Error('请先配置提示词连接');
  const connection = { ...selected };
  assertNoInlineAudio(connection.model);
  // Keep private chat, world books, generated text and endpoint credentials out of the debug log.
  const job = queue.enqueue(async taskSignal => {
    const started = Date.now();
    const id = addDebugLog({ kind: 'llm', status: 'running', llmDetail: {
      url: '/api/backends/chat-completions/generate', model: connection.model, stream: connection.stream,
      messages: [{ role: 'user', content: label }],
    } });
    try {
      assertNoSecrets(messages);
      assertNoInlineAudio(messages);
      const result = await generateLlmPrompt({ connection, messages, signal: taskSignal,
        secret: readVerifiedConnectionSecret(llmSecretKey(connection.id), { ...settings, llmConnections: [connection] }) });
      taskSignal.throwIfAborted();
      assertNoInlineAudio(result.text);
      const parsed = parse(result.text);
      assertCharacterContentSafe(parsed);
      updateDebugLog(id, { status: 'success', httpStatus: result.httpStatus, durationMs: Date.now() - started });
      return parsed;
    } catch (error) {
      updateDebugLog(id, { status: taskSignal.aborted ? 'cancelled' : 'error', durationMs: Date.now() - started,
        errorSummary: taskSignal.aborted ? undefined : label + '失败' });
      throw error;
    }
  }, { signal });
  try { return await job.promise; }
  catch (error) { signal?.throwIfAborted(); throw error; }
}

interface ProgressOptions {
  signal?: AbortSignal;
  onProgress?: (done: number, total: number) => void;
}

async function runBatches(batches: LlmMessage[][], label: string, qualifier: string | undefined, options: ProgressOptions) {
  options.signal?.throwIfAborted();
  const controller = new AbortController();
  const abort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener('abort', abort, { once: true });
  let next = 0, done = 0;
  const results: CharacterDraftCandidate[][] = [];
  async function worker() {
    while (next < batches.length) {
      const index = next++;
      results[index] = await request(label, batches[index]!, raw => parseExtractedCharactersResponse(raw, qualifier), controller.signal);
      controller.signal.throwIfAborted();
      options.onProgress?.(++done, batches.length);
    }
  }
  try {
    await Promise.all([worker(), worker()]);
    controller.signal.throwIfAborted();
    return mergeCandidateBatch(results);
  } finally {
    options.signal?.removeEventListener('abort', abort);
    controller.abort();
  }
}

export async function extractCharactersFromSources(options: ProgressOptions & {
  entries: Array<{ title: string; content: string }>; defaultQualifier?: string; hint?: string;
}) {
  const batches = chunkSourceTexts(options.entries).map(chunk => buildCharacterExtractMessages(chunk, options));
  return runBatches(batches, '角色资料提取', options.defaultQualifier, options);
}

export async function generateFandomCharacters(options: ProgressOptions & Parameters<typeof buildFandomCharacterMessages>[0]) {
  const names = parseFandomNameList(options.names.join('\n'));
  const batches: LlmMessage[][] = [];
  for (let i = 0; i < names.length; i += 12) {
    batches.push(buildFandomCharacterMessages({ ...options, names: names.slice(i, i + 12) }));
  }
  return runBatches(batches, '同人角色速建', options.workName, options);
}

export async function extractSingleCharacterFromNote(options: {
  description: string; name?: string; qualifier?: string; signal?: AbortSignal;
}): Promise<CharacterDraftCandidate> {
  options.signal?.throwIfAborted();
  const targetName = normalizeCharacterName(options.name ?? '');
  if (!options.description.trim()) throw new Error('没有可用于提取角色的资料');
  const messages = buildCharacterExtractMessages(options.description, { targetName, defaultQualifier: options.qualifier,
    hint: '仅输出一张角色卡。' });
  return request('单卡外貌提取', messages, raw => {
    const list = parseExtractedCharactersResponse(raw, options.qualifier);
    const card = targetName ? list.find(item => [item.name, ...item.aliases].some(name =>
      name.toLocaleLowerCase() === targetName.toLocaleLowerCase())) : list[0];
    if (!card) throw new Error('未提取到目标角色');
    return card;
  }, options.signal);
}

export async function convertCharacterTraits(options: Parameters<typeof buildTraitConvertMessages>[0] & { signal?: AbortSignal }) {
  return request('角色外貌转换', buildTraitConvertMessages(options), parseTraitConvertResponse, options.signal);
}

interface ChatGuard { chatId?: string; metadataRef?: Record<string, unknown> }

function captureChat(guard: ChatGuard = {}) {
  const context = getStContext();
  const chatId = guard.chatId ?? getChatId(context);
  const metadata = toRaw(guard.metadataRef ?? context.chatMetadata);
  const cards = chatSettings.characters;
  return () => {
    const live = getStContext();
    if (chatId !== getChatId(live) || (activeChatIdRef.value && activeChatIdRef.value !== chatId)
      || metadata !== toRaw(live.chatMetadata) || cards !== chatSettings.characters) {
      throw new DOMException('当前聊天已切换，角色操作已失效', 'AbortError');
    }
    return live;
  };
}

export async function extractCharacterFromCurrentChat(options: { name: string; messageId?: number; qualifier?: string; signal?: AbortSignal }) {
  options.signal?.throwIfAborted();
  const current = captureChat();
  const { entries } = await collectCurrentStCharacterSources(current(), options.signal);
  const description = collectRecentChatContextForCharacter(options.name, current(), 12, entries, settings.textCleaning, options.messageId);
  const result = await extractSingleCharacterFromNote({ ...options, description });
  current();
  return result;
}

export const exportCharacterPackSafe = serializeCharacterPack;

export async function commitBatchCharacterImport(options: ChatGuard & {
  scope: 'global' | 'chat'; candidates: CharacterDraftCandidate[]; conflictMode: CharacterImportConflictMode;
}) {
  const { candidates, conflictMode } = options;
  assertCharacterContentSafe(candidates);
  async function apply(cards: CharacterCard[], save: () => void | Promise<void>) {
    const { nextList, added, updated, skipped } = applyCharacterImportPlan(cards, candidates, conflictMode);
    const stats = { added, updated, skipped, total: candidates.length };
    if (!added && !updated) return stats;
    // The plan shares untouched cards. Retain their reactive identities and only validate replacements.
    const previous = [...cards];
    const next = nextList.map((card, i) => card === previous[i] ? card : validateCharacterCardInput(card));
    cards.splice(0, cards.length, ...next);
    try { await save(); }
    catch (error) {
      cards.splice(0, cards.length, ...previous);
      throw error;
    }
    return stats;
  }
  if (options.scope === 'global') return apply(settings.globalCharacters, () => saveSettings());
  const current = captureChat(options);
  return enqueueChatMetadataTransaction(async () => {
    const context = current();
    return apply(chatSettings.characters, () => saveChatSettings(context));
  });
}

export async function updateChatEnabledGlobalQualifiers(enabledGlobalQualifiers: string[] | undefined, guard?: ChatGuard): Promise<boolean> {
  const current = captureChat(guard);
  const next = validateChatSettings({ version: 1, characters: [], enabledGlobalQualifiers }).enabledGlobalQualifiers;
  return enqueueChatMetadataTransaction(async () => {
    const context = current();
    const cards = chatSettings.characters, previous = chatSettings.enabledGlobalQualifiers;
    if (next === undefined) delete chatSettings.enabledGlobalQualifiers;
    else chatSettings.enabledGlobalQualifiers = next;
    try { await saveChatSettings(context); }
    catch (error) {
      if (cards === chatSettings.characters) {
        if (previous === undefined) delete chatSettings.enabledGlobalQualifiers;
        else chatSettings.enabledGlobalQualifiers = previous;
      }
      throw error;
    }
    return true;
  });
}
