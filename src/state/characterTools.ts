import { toRaw } from 'vue';
import { BackendQueue } from '../backends/queue';
import { BackendError } from '../backends/types';
import { normalizeCharacterName } from '../core/charExpand';
import { applyCharacterImportPlan, assertCharacterContentSafe, buildCharacterExtractMessages, buildFandomCharacterMessages, buildTraitConvertMessages,
  CHARACTER_EXTRACT_SYSTEM_PROMPT, CHARACTER_TRAIT_CONVERT_SYSTEM_PROMPT, FANDOM_CHARACTER_SYSTEM_PROMPT,
  chunkSourceTexts, mergeCandidateBatch, parseExtractedCharactersResponse, parseFandomNameList, parseTraitConvertResponse, serializeCharacterPack } from '../core/characterImport';
import { stripThinkBlocks } from '../core/promptProtocol';
import type { CharacterCard, CharacterDraftCandidate, CharacterImportConflictMode, LlmMessage } from '../core/types';
import { getChatId, getStContext } from '../st/context';
import { assertNoInlineAudio, containsInlineAudio } from '../st/files';
import { llmResponseForLog } from '../st/llmContent';
import { generateLlmPrompt } from '../st/llmProxy';
import { collectCurrentStCharacterSources, collectRecentChatContextForCharacter } from '../st/worldInfo';
import { addDebugLog, sanitizeDebugText, updateDebugLog } from './debugLog';
import { createLlmLogDetail, llmErrorCode, logLlmPayload, logLlmResponse, updateLlmLog } from './pipeline';
import { llmSecretKey } from './pipelineContract';
import { assertNoSecrets, snapshotStoredSecrets } from './secrets';
import { activeChatIdRef, chatSettings, enqueueChatMetadataTransaction, readVerifiedConnectionSecret, saveChatSettings, saveSettings,
  settings, validateCharacterCardInput, validateChatSettings } from './settings';

const queue = new BackendQueue('character', 2);

function characterConnection() {
  const selected = settings.llmConnections.find(item => item.id === settings.activeLlmConnectionId);
  if (!selected) throw new Error('请先配置提示词连接');
  assertNoInlineAudio(selected.model);
  return { ...selected };
}

function validateCharacterInput<T extends ProgressOptions>(label: string, system: string, { signal, onProgress, ...input }: T) {
  signal?.throwIfAborted();
  function reject(error: unknown, placeholder: string): never {
    // Never include rejected source material, even if normalization would hide a credential marker.
    const detail = createLlmLogDetail(characterConnection(), [
      { role: 'system', content: system }, { role: 'user', content: placeholder },
    ], label);
    const errorRaw = sanitizeDebugText(error instanceof Error ? error.message : String(error));
    addDebugLog({ kind: 'llm', status: 'error', errorSummary: `${label}失败：${errorRaw}`,
      llmDetail: { ...detail, stage: 'validate', errorCode: 'VALIDATION_ERROR', errorRaw } });
    throw error;
  }
  try { assertNoSecrets(input, snapshotStoredSecrets()); } catch (error) { reject(error, '***'); }
  try { assertNoInlineAudio(input); } catch (error) { reject(error, '[audio]'); }
}

class BatchRequestError extends Error {
  constructor(reason: string, readonly retryable: boolean, cause: unknown) {
    super(reason, { cause });
  }
}

async function request<T>(label: string, messages: LlmMessage[], parse: (raw: string) => T, signal?: AbortSignal, batch = false): Promise<T> {
  signal?.throwIfAborted();
  const connection = characterConnection();
  const job = queue.enqueue(async taskSignal => {
    const started = Date.now();
    const detail = createLlmLogDetail(connection, messages, label);
    detail.stage = 'validate';
    const id = addDebugLog({ kind: 'llm', status: 'running', llmDetail: detail });
    const cancel = () => updateDebugLog(id, { status: 'cancelled', durationMs: Date.now() - started });
    taskSignal.addEventListener('abort', cancel, { once: true });
    let parsing = false;
    try {
      assertNoSecrets(messages);
      assertNoInlineAudio(messages);
      detail.stage = 'request';
      updateLlmLog(id, { stage: detail.stage });
      const result = await generateLlmPrompt({ connection, messages, signal: taskSignal,
        secret: readVerifiedConnectionSecret(llmSecretKey(connection.id), { ...settings, llmConnections: [connection] }),
        onPayloadReady(payload, endpoint) {
          taskSignal.throwIfAborted();
          logLlmPayload(id, detail, payload, endpoint);
        } });
      taskSignal.throwIfAborted();
      logLlmResponse(id, detail, result);
      assertNoInlineAudio(result.text);
      parsing = true;
      const { thinkContent } = stripThinkBlocks(result.text);
      if (thinkContent && !containsInlineAudio(thinkContent)) {
        updateLlmLog(id, { thinkContent: sanitizeDebugText(thinkContent, id) });
      }
      const parsed = parse(result.text);
      parsing = false;
      detail.stage = 'validate';
      assertCharacterContentSafe(parsed);
      updateLlmLog(id, { stage: detail.stage, parsedDraft: parsed }, { status: 'success', durationMs: Date.now() - started });
      return parsed;
    } catch (error) {
      if (taskSignal.aborted) throw error; // The abort listener already finalized the log, even for a late response.
      if ((error instanceof Error && error.name === 'AbortError') || (error instanceof BackendError && error.code === 'CANCELLED')) {
        cancel();
        throw error;
      }
      const reason = error instanceof Error ? error.message : String(error);
      const backend = error instanceof BackendError ? error : undefined;
      const raw = llmResponseForLog(backend?.rawDetail ?? reason);
      const errorRaw = containsInlineAudio(raw) ? '[audio]' : sanitizeDebugText(raw, id);
      const httpStatus = backend?.httpStatus;
      const response = detail.rawResponse === undefined && httpStatus !== undefined && backend?.rawDetail !== undefined
        ? { rawResponse: errorRaw, rawResponseLength: raw.length } : {};
      const errorCode = llmErrorCode(error, detail.stage);
      const summary = containsInlineAudio(reason) ? '响应含内嵌媒体，已隐藏' : sanitizeDebugText(reason, id);
      updateLlmLog(id, { ...response, stage: detail.stage, errorCode, errorRaw }, {
        status: 'error', durationMs: Date.now() - started, ...(httpStatus !== undefined && { httpStatus }),
        errorSummary: `${label}失败：${summary}`,
      });
      if (batch && httpStatus !== 401 && httpStatus !== 403 && errorCode !== 'AUTH' && errorCode !== 'CONFIG_ERROR') {
        throw new BatchRequestError(summary, parsing && errorCode === 'PARSE_ERROR', error);
      }
      throw error;
    } finally {
      taskSignal.removeEventListener('abort', cancel);
    }
  }, { signal });
  try { return await job.promise; }
  catch (error) { signal?.throwIfAborted(); throw error; }
}

export interface BatchFailureInfo {
  batchIndex: number;
  totalBatches: number;
  taskLabel: string;
  reason: string;
}

interface ProgressOptions {
  signal?: AbortSignal;
  onProgress?: (done: number, total: number) => void;
  onBatchError?: (failure: BatchFailureInfo) => void;
}

async function runBatches(batches: LlmMessage[][], label: string, qualifier: string | undefined, options: ProgressOptions) {
  options.signal?.throwIfAborted();
  const controller = new AbortController();
  const abort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener('abort', abort, { once: true });
  let next = 0, done = 0;
  const results: CharacterDraftCandidate[][] = [];
  const failures: BatchRequestError[] = [];
  const parse = (raw: string) => parseExtractedCharactersResponse(raw, qualifier);
  async function worker() {
    while (next < batches.length) {
      controller.signal.throwIfAborted();
      const index = next++;
      const taskLabel = batches.length > 1 ? `${label} · 第 ${index + 1}/${batches.length} 批` : label;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const title = attempt === 0 ? taskLabel : `${taskLabel}（重试）`;
          results[index] = await request(title, batches[index]!, parse, controller.signal, true);
          break;
        } catch (error) {
          controller.signal.throwIfAborted();
          if (!(error instanceof BatchRequestError)) {
            controller.abort(error);
            throw error;
          }
          if (attempt === 0 && error.retryable) continue;
          if (batches.length === 1) throw error.cause;
          failures.push(error);
          options.onBatchError?.({ batchIndex: index + 1, totalBatches: batches.length, taskLabel, reason: error.message });
          break;
        }
      }
      controller.signal.throwIfAborted();
      options.onProgress?.(++done, batches.length);
    }
  }
  try {
    await Promise.all([worker(), worker()]);
    controller.signal.throwIfAborted();
    if (failures.length && failures.length === batches.length) throw failures[0]!.cause;
    return mergeCandidateBatch(results.filter(Boolean));
  } finally {
    options.signal?.removeEventListener('abort', abort);
    controller.abort();
  }
}

export async function extractCharactersFromSources(options: ProgressOptions & {
  entries: Array<{ title: string; content: string }>; defaultQualifier?: string; hint?: string;
}) {
  const label = '角色资料提取';
  validateCharacterInput(label, CHARACTER_EXTRACT_SYSTEM_PROMPT, options);
  const batches = chunkSourceTexts(options.entries).map(chunk => buildCharacterExtractMessages(chunk, options));
  return runBatches(batches, label, options.defaultQualifier, options);
}

export async function generateFandomCharacters(options: ProgressOptions & Parameters<typeof buildFandomCharacterMessages>[0]) {
  const label = '同人角色速建';
  validateCharacterInput(label, FANDOM_CHARACTER_SYSTEM_PROMPT, options);
  const names = parseFandomNameList(options.names.join('\n'));
  const batches: LlmMessage[][] = [];
  for (let i = 0; i < names.length; i += 12) {
    batches.push(buildFandomCharacterMessages({ ...options, names: names.slice(i, i + 12) }));
  }
  return runBatches(batches, label, options.workName, options);
}

export async function extractSingleCharacterFromNote(options: {
  description: string; name?: string; qualifier?: string; signal?: AbortSignal;
}): Promise<CharacterDraftCandidate> {
  const label = '单卡外貌提取';
  validateCharacterInput(label, CHARACTER_EXTRACT_SYSTEM_PROMPT, options);
  const targetName = normalizeCharacterName(options.name ?? '');
  if (!options.description.trim()) throw new Error('没有可用于提取角色的资料');
  const messages = buildCharacterExtractMessages(options.description, { targetName, defaultQualifier: options.qualifier,
    hint: '仅输出一张角色卡。' });
  return request(label, messages, raw => {
    const list = parseExtractedCharactersResponse(raw, options.qualifier);
    const card = targetName ? list.find(item => [item.name, ...item.aliases].some(name =>
      name.toLocaleLowerCase() === targetName.toLocaleLowerCase())) : list[0];
    if (!card) throw new Error('未提取到目标角色');
    return card;
  }, options.signal);
}

export async function convertCharacterTraits(options: Parameters<typeof buildTraitConvertMessages>[0] & { signal?: AbortSignal }) {
  const label = '角色外貌转换';
  validateCharacterInput(label, CHARACTER_TRAIT_CONVERT_SYSTEM_PROMPT, options);
  return request(label, buildTraitConvertMessages(options), parseTraitConvertResponse, options.signal);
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
