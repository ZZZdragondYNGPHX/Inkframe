import type { LlmConnection, LlmMessage } from '../core/types';
import { BackendError } from '../backends/types';
import { checkedFetch, createRequestScope, normalizeRequestError } from '../backends/nai';
import { assembleLlmContent, readLlmBlocks } from './llmContent';
import { getStHeaders, getStMainLlmConfig, type StMainLlmConfig } from './context';

export interface LlmProxyOptions {
  connection: LlmConnection;
  secret?: string;
  signal?: AbortSignal;
  headers?: Record<string, string>;
  mainConfig?: StMainLlmConfig;
}
export interface LlmGenerateOptions extends LlmProxyOptions {
  messages: LlmMessage[];
  onPayloadReady?: (payload: unknown, endpoint: string) => void;
}
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
function invalid(rawDetail: string, httpStatus?: number): never {
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '提示词 API 响应无效，请查看错误原文', rawDetail, httpStatus });
}
function emptyContentError(rawDetail: string, httpStatus?: number, finishReason?: string, hasReasoning?: boolean): never {
  const reason = finishReason?.trim().toLowerCase();
  let userMessage: string;
  if (reason && ['length', 'max_tokens', 'max_output_tokens'].includes(reason)) {
    userMessage = hasReasoning
      ? '模型思考已耗尽最大输出 Token，未输出正文；请调大最大输出 Token 或关闭模型思考后重试'
      : '输出已达到最大输出 Token 上限且无正文（可能被模型思考耗尽），请调大最大输出 Token 或关闭模型思考后重试';
  } else if (reason && ['content_filter', 'safety', 'prohibited_content', 'blocklist', 'recitation', 'spii', 'image_safety'].includes(reason)) {
    userMessage = '提示词 API 因安全策略拦截了本次输出，未返回正文；请更换模型或调整内容后重试';
  } else if (hasReasoning) {
    userMessage = '模型仅返回思考内容、未输出正文，请调大最大输出 Token 或更换模型后重试';
  } else return invalid(rawDetail, httpStatus);
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage, rawDetail, httpStatus });
}
function responseReadError(error: unknown, httpStatus: number): never {
  if (error instanceof BackendError || (error instanceof Error && error.name === 'AbortError')) throw error;
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '服务响应处理失败', rawDetail: String(error), httpStatus, cause: error });
}
export function buildLlmConnectionPayload(options: LlmProxyOptions): Record<string, unknown> {
  try { return connectionPayload(options); }
  catch (error) {
    if (!(error instanceof Error) || error instanceof BackendError || error.name === 'AbortError') throw error;
    // Host configuration and URL parsing can fail before a request reaches the network.
    throw new BackendError({ code: 'CONFIG_ERROR', userMessage: error.message, cause: error });
  }
}

function connectionPayload(options: LlmProxyOptions): Record<string, unknown> {
  const connection = options.connection;
  if (connection.mode === 'st_main') {
    const main = options.mainConfig ?? getStMainLlmConfig();
    return { chat_completion_source: main.source, model: main.model, reverse_proxy: main.reverseProxy ?? '', proxy_password: main.proxyPassword ?? '',
      ...(main.source === 'custom' ? { custom_url: main.customUrl ?? '', custom_include_headers: main.customIncludeHeaders ?? '', custom_include_body: main.customIncludeBody ?? '', custom_exclude_body: main.customExcludeBody ?? '' } : {}) };
  }
  if (!connection.baseUrl.trim()) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '请先填写提示词 API 地址' });
  const url = new URL(connection.baseUrl);
  if (!['http:', 'https:'].includes(url.protocol)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '提示词 API 地址必须是 HTTP(S) URL' });
  return { chat_completion_source: 'openai', model: connection.model, reverse_proxy: connection.baseUrl.replace(/\/+$/, ''), proxy_password: options.secret ?? '' };
}

interface LlmChunk { blockCount?: number; text: string; reasoning: string; finished: boolean; finishReason?: string }
function finishReasonOf(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}
function stringContent(value: unknown, raw: string, httpStatus?: number): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') invalid(raw, httpStatus);
  return value;
}
function responseChunk(value: unknown, raw: string, httpStatus?: number): LlmChunk {
  if (!record(value) || value.error != null || value.type === 'error') invalid(raw, httpStatus);
  const result: LlmChunk = { text: '', reasoning: '', finished: false };
  const blocks = (entries: unknown, gemini = false) => {
    if (!Array.isArray(entries)) invalid(raw, httpStatus);
    result.blockCount = entries.length;
    Object.assign(result, readLlmBlocks(entries, gemini, () => invalid(raw, httpStatus)));
  };
  // Prefer richer provider-native blocks over ST's lossy OpenAI-shaped choices wrapper
  // (e.g. Claude non-stream attaches full `content[]` alongside single-block `choices`,
  // and Gemini non-stream attaches `responseContent.parts` with `thought` blocks).
  if (Array.isArray(value.content)) {
    blocks(value.content);
    result.finishReason = finishReasonOf(value.stop_reason);
  } else if (record(value.responseContent) && Array.isArray(value.responseContent.parts)) {
    blocks(value.responseContent.parts, true);
  } else if (Array.isArray(value.candidates) && value.candidates.length) {
    const candidate: unknown = value.candidates[0];
    if (!record(candidate)) invalid(raw, httpStatus);
    if (candidate.content !== undefined) {
      if (!record(candidate.content)) invalid(raw, httpStatus);
      blocks(candidate.content.parts, true);
    }
    result.finishReason = finishReasonOf(candidate.finishReason);
    result.finished = !!result.finishReason;
  } else if (Array.isArray(value.choices) && value.choices.length) {
    const choice: unknown = value.choices[0];
    if (!record(choice)) invalid(raw, httpStatus);
    const delta = record(choice.delta) ? choice.delta : record(choice.message) ? choice.message : undefined;
    result.text = stringContent(delta?.content ?? choice.text, raw, httpStatus);
    result.reasoning = stringContent(delta?.reasoning_content ?? delta?.reasoning, raw, httpStatus);
    result.finishReason = finishReasonOf(choice.finish_reason);
    result.finished = choice.finish_reason !== undefined && choice.finish_reason !== null;
  } else if (value.type === 'content_block_delta') {
    if (!record(value.delta)) invalid(raw, httpStatus);
    result.text = stringContent(value.delta.text, raw, httpStatus);
    result.reasoning = stringContent(value.delta.thinking, raw, httpStatus);
    result.finishReason = finishReasonOf(value.delta.stop_reason);
    result.finished = value.delta.stop_reason != null;
  } else if (value.type === 'message-end' || value.type === 'stream-end') {
    if (record(value.delta)) result.finishReason = finishReasonOf(value.delta.finish_reason);
    result.finished = true;
  } else if (value.type === 'message_stop') {
    result.finished = true;
  } else if (value.type === 'message_delta') {
    if (!record(value.delta)) invalid(raw, httpStatus);
    result.finishReason = finishReasonOf(value.delta.stop_reason);
    result.finished = value.delta.stop_reason != null;
  } else if (record(value.delta) && record(value.delta.message) && record(value.delta.message.content)) {
    result.text = stringContent(value.delta.message.content.text, raw, httpStatus);
    result.finishReason = finishReasonOf(value.delta.finish_reason);
    result.finished = value.delta.finish_reason != null;
  } else if (record(value.message) && Array.isArray(value.message.content)) {
    blocks(value.message.content);
  } else if (!['message_start', 'content_block_start', 'content_block_stop', 'ping', 'message-start', 'content-start', 'content-end'].includes(String(value.type))
    && value.usage == null && value.usageMetadata == null
    && !(Array.isArray(value.choices) && value.choices.length === 0 && value.object === 'chat.completion.chunk')) {
    invalid(raw, httpStatus);
  }
  return result;
}
export function contentFromResponse(value: unknown, raw: string, httpStatus?: number): string {
  const chunk = responseChunk(value, raw, httpStatus);
  const assembled = assembleLlmContent(chunk);
  if (!chunk.text.trim()) {
    emptyContentError((chunk.blockCount ?? 0) > 1 ? assembled : raw, httpStatus, chunk.finishReason, !!chunk.reasoning.trim());
  }
  return assembled;
}

export async function collectLlmSse(response: Response, signal?: AbortSignal): Promise<{ text: string; rawResponse: string }> {
  if (!response.body) invalid('流式响应缺少 body', response.status);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let rawResponse = '';
  let text = '';
  let reasoning = '';
  let done = false;
  let finished = false;
  let finishReason: string | undefined;
  const assembled = () => assembleLlmContent({ text, reasoning });
  const consume = (block: string) => {
    const data = block.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).replace(/^ /, '')).join('\n');
    if (!data) return false;
    if (data.trim() === '[DONE]') { done = true; return true; }
    let parsed: unknown;
    try { parsed = JSON.parse(data); }
    catch {
      if (!text && !reasoning) invalid(data, response.status);
      // Keep the assembled channels next to the unfinished event so a split credential can be redacted.
      invalid(`流式响应意外中断：data: ${JSON.stringify({ text, reasoning })}\n\n${block}`, response.status);
    }
    const chunk = responseChunk(parsed, data, response.status);
    text += chunk.text;
    reasoning += chunk.reasoning;
    finished ||= chunk.finished;
    if (chunk.finishReason) finishReason = chunk.finishReason;
    return true;
  };
  const abort = () => { void reader.cancel().catch(error => console.warn('SceneWeave LLM 流取消失败', String(error))); };
  signal?.addEventListener('abort', abort, { once: true });
  try {
    signal?.throwIfAborted();
    while (!done) {
      const chunk = await reader.read();
      signal?.throwIfAborted();
      const decoded = decoder.decode(chunk.value, { stream: !chunk.done });
      rawResponse += decoded;
      buffer += decoded;
      let boundary: RegExpExecArray | null;
      while ((boundary = /\r?\n[ \t]*\r?\n/.exec(buffer))) {
        consume(buffer.slice(0, boundary.index));
        buffer = buffer.slice(boundary.index + boundary[0].length);
        if (done) break;
      }
      if (chunk.done) {
        if (!done && consume(buffer)) buffer = '';
        break;
      }
    }
    if (!done && !finished) invalid(`流式响应意外中断：${text || reasoning ? assembled() + buffer : rawResponse}`, response.status);
    if (!text.trim()) emptyContentError(rawResponse || '提示词 API 返回空内容', response.status, finishReason, !!reasoning.trim());
    if (done) await reader.cancel();
    return { text: assembled(), rawResponse };
  } catch (error) {
    return responseReadError(error, response.status);
  } finally { signal?.removeEventListener('abort', abort); reader.releaseLock(); }
}

export async function generateLlmPrompt(options: LlmGenerateOptions): Promise<{ text: string; rawResponse: string; payloadSent: unknown; httpStatus: number }> {
  const endpoint = '/api/backends/chat-completions/generate';
  const connection = options.connection;
  const base = buildLlmConnectionPayload(options);
  if (!base.model) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '请先选择提示词模型' });
  if (!options.messages.length) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '提示词请求不能为空' });
  const payload = { ...base, messages: options.messages, stream: connection.stream, temperature: connection.temperature, max_tokens: connection.maxTokens };
  const scope = createRequestScope(options.signal, connection.timeoutMs || 120_000);
  try {
    options.onPayloadReady?.(payload, endpoint);
    const response = await checkedFetch(endpoint, { method: 'POST', headers: { ...(options.headers ?? getStHeaders()), 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: scope.signal });
    let result: { text: string; rawResponse: string };
    if (response.headers.get('content-type')?.includes('text/event-stream') || (connection.stream && !response.headers.get('content-type')?.includes('application/json'))) {
      result = await collectLlmSse(response, scope.signal);
    } else {
      const rawResponse = await response.text().catch(error => responseReadError(error, response.status));
      let parsed: unknown;
      try { parsed = JSON.parse(rawResponse); } catch { invalid(rawResponse, response.status); }
      result = { text: contentFromResponse(parsed, rawResponse, response.status), rawResponse };
    }
    scope.signal.throwIfAborted();
    return { ...result, payloadSent: payload, httpStatus: response.status };
  } catch (error) { throw normalizeRequestError(error, scope); } finally { scope.dispose(); }
}

export async function fetchLlmModels(options: LlmProxyOptions): Promise<string[]> {
  const scope = createRequestScope(options.signal, options.connection.timeoutMs || 120_000);
  try {
    const response = await checkedFetch('/api/backends/chat-completions/status', { method: 'POST', headers: { ...(options.headers ?? getStHeaders()), 'Content-Type': 'application/json' }, body: JSON.stringify(buildLlmConnectionPayload(options)), signal: scope.signal });
    const raw = await response.text().catch(error => responseReadError(error, response.status));
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { invalid(raw, response.status); }
    if (record(parsed) && parsed.error) invalid(raw, response.status);
    const values = Array.isArray(parsed) ? parsed : record(parsed) ? parsed.data ?? parsed.models : undefined;
    if (!Array.isArray(values)) invalid(raw, response.status);
    const models = values.map((value: unknown) => typeof value === 'string' ? value : record(value) && typeof value.id === 'string' ? value.id : undefined);
    if (models.some(model => model === undefined)) invalid(raw, response.status);
    scope.signal.throwIfAborted();
    return [...new Set(models as string[])];
  } catch (error) { throw normalizeRequestError(error, scope); } finally { scope.dispose(); }
}
export async function testLlmConnection(options: LlmProxyOptions): Promise<{ ok: true; models: string[] }> {
  return { ok: true, models: await fetchLlmModels(options) };
}
