import type { ImageDimensions, LlmContentPart, OpenAiImageApiMode, OpenAiImageConnection, VisualReferenceRole } from '../core/types';
import { assertNoSecrets } from '../state/secrets';
import { checkedFetch, createRequestScope, normalizeRequestError } from './nai';
import { unpackNaiResponse } from './naiUnpack';
import { extractImageDimensions, toDataUrl } from './imageMedia';
import { BackendError, type GenerateImageRequest, type GenerateImageResult } from './types';

export { extractImageDimensions };

type JsonObject = Record<string, unknown>;
const object = (value: unknown): value is JsonObject => value !== null && typeof value === 'object' && !Array.isArray(value);
function invalid(rawDetail: string): never {
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '生图服务未返回有效图片，请查看错误原文', rawDetail });
}
function endpointUrl(connection: OpenAiImageConnection): URL {
  let url: URL;
  try { url = new URL(connection.endpoint); }
  catch { throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'OpenAI 生图地址必须为 HTTP(S) URL' }); }
  if (!['http:', 'https:'].includes(url.protocol)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'OpenAI 生图地址必须为 HTTP(S) URL' });
  return url;
}
export function resolveOpenAiImageEndpoint(connection: OpenAiImageConnection, apiMode: OpenAiImageApiMode): string {
  const url = endpointUrl(connection);
  if (!connection.autoAppendPath) return connection.endpoint;
  const path = url.pathname.replace(/\/+$/, '');
  url.pathname = path;
  if (!/\/(?:images\/generations|chat\/completions)$/.test(path)) url.pathname = `${path || '/v1'}${apiMode === 'chat' ? '/chat/completions' : '/images/generations'}`;
  return url.toString();
}
export function resolveOpenAiImageEditEndpoint(connection: OpenAiImageConnection): string {
  const url = endpointUrl(connection);
  const path = url.pathname.replace(/\/+$/, '').replace(/\/(?:images\/generations|chat\/completions)$/, '/images/edits');
  url.pathname = path.endsWith('/images/edits') ? path : `${path || '/v1'}/images/edits`;
  return url.toString();
}
export function resolveOpenAiModelsEndpoint(connection: OpenAiImageConnection): string {
  const url = endpointUrl(connection);
  const path = url.pathname.replace(/\/+$/, '').replace(/\/(?:images\/(?:generations|edits)|chat\/completions|models)$/, '');
  url.pathname = `${path || '/v1'}/models`;
  return url.toString();
}

/** Map custom pixel dimensions to the nearest commonly supported aspect ratio. */
export function dimensionsToAspectRatio(dimensions: ImageDimensions): string {
  const ratio = dimensions.width / dimensions.height;
  if (!(ratio > 0) || !Number.isFinite(ratio)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '图片尺寸无效' });
  const ratios = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
  return ratios.reduce((best, next) => {
    const distance = (value: string) => { const [w, h] = value.split(':').map(Number); return Math.abs(Math.log(ratio / (w! / h!))); };
    return distance(next) < distance(best) ? next : best;
  });
}
export function parseOpenAiExtraBody(raw?: string): JsonObject {
  if (!raw?.trim()) return {};
  let parsed: unknown;
  try { parsed = JSON.parse(raw); }
  catch { throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'extraBodyJson 必须为合法 JSON 对象' }); }
  if (!object(parsed)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'extraBodyJson 必须为合法 JSON 对象' });
  assertNoSecrets(parsed);
  return parsed;
}

const referenceHints: Record<VisualReferenceRole, string> = {
  identity: '角色身份参考，保持人物的面部特征、发型与身份一致。',
  outfit: '服装参考，保持服装的款式、材质、配色和配饰一致。',
  style: '画风参考，延续画风、笔触和色彩表现。',
  environment: '场景参考，延续场景布局、光影和氛围。',
  composition: '构图参考，沿用机位、景别和主体的相对位置。',
  base: '修改底图，基于此图定向修改，保留未指定修改的细节。',
  mask: '局部重绘遮罩，限定底图中允许修改的区域。',
};

export function buildOpenAiImagePayload(request: GenerateImageRequest): JsonObject {
  const params = request.profile.openaiParams;
  if (request.connection.type !== 'openai' || !params?.model.trim() || !['images', 'chat'].includes(params.apiMode) || !['size', 'aspect_ratio', 'none'].includes(params.sizeParam)) {
    throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '请配置有效的 OpenAI 生图模型和调用模式' });
  }
  const extra = parseOpenAiExtraBody(params.extraBodyJson);
  for (const key of ['model', 'prompt', 'n', 'image', 'images', 'mask', 'messages', 'stream', 'response_format']) delete extra[key];
  const size = `${request.dimensions.width}x${request.dimensions.height}`;
  const refs = request.resolvedReferences ?? [];
  let promptText = [request.prompt.positive, request.prompt.nl].filter(Boolean).join('\n\n').trim();
  if (!promptText) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '提示词不能为空' });
  if (refs.length) {
    const edit = request.shot?.editInstruction?.trim();
    if (edit && !promptText.includes(edit)) promptText += `\n\n${edit}`;
  }
  const payload: JsonObject = { model: params.model };
  if (params.apiMode === 'chat') {
    const parts: LlmContentPart[] = [];
    for (const ref of refs) {
      const name = ref.characterId && request.shot?.subjects.find(subject => subject.characterId === ref.characterId)?.name;
      const label = name || ref.label;
      parts.push({ type: 'text', text: (label ? `「${label}」` : '') + referenceHints[ref.role] },
        { type: 'image_url', image_url: { url: toDataUrl(ref) } });
    }
    if (refs.length) parts.push({ type: 'text', text: promptText });
    payload.messages = [{ role: 'user', content: refs.length ? parts : promptText }];
    payload.stream = Boolean(params.stream);
  } else {
    payload.prompt = promptText;
    payload.n = 1;
    if (refs.length) {
      const mask = refs.find(ref => ref.role === 'mask');
      const images = [...refs.filter(ref => ref.role === 'base'), ...refs.filter(ref => ref.role !== 'mask' && ref.role !== 'base')];
      payload.images = images.map(ref => ({ image_url: toDataUrl(ref) }));
      if (mask) payload.mask = { image_url: toDataUrl(mask) };
    }
  }
  if (params.sizeParam === 'size') payload.size = size;
  if (params.sizeParam === 'aspect_ratio') {
    const aspect_ratio = dimensionsToAspectRatio(request.dimensions);
    if (params.apiMode === 'chat') payload.image_config = { aspect_ratio };
    else payload.aspect_ratio = aspect_ratio;
  }
  if (params.apiMode === 'images' && params.responseFormat && params.responseFormat !== 'auto') payload.response_format = params.responseFormat;
  if (params.quality) {
    if (object(payload.image_config)) payload.image_config.image_size = params.quality;
    else payload.quality = params.quality;
  }
  return { ...payload, ...extra, ...(object(payload.image_config) && object(extra.image_config) ? { image_config: { ...payload.image_config, ...extra.image_config } } : {}) };
}

function imageFromText(text: string): string | undefined {
  const markdown = /!\[[^\]]*\]\(\s*(<?(?:data:image\/[^\s)]+|https?:\/\/[^\s)]+)>?)(?:\s+["'][^"']*["'])?\s*\)/i.exec(text);
  if (markdown) return markdown[1]!.replace(/^<|>$/g, '');
  const embedded = /data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/\s]+={0,2}/i.exec(text);
  if (embedded) return embedded[0].trim();
  const trimmed = text.trim();
  return /^(?:data:image\/(?:png|jpe?g|webp);base64,[a-z0-9+/=\s]+|https?:\/\/[^\s<>]+)$/i.test(trimmed) ? trimmed : undefined;
}
function chatImage(value: unknown, depth = 0): string | undefined {
  if (depth > 16) invalid('聊天图片响应嵌套层数过多');
  if (typeof value === 'string') return imageFromText(value);
  if (Array.isArray(value)) {
    for (const part of value) { const found = chatImage(part, depth + 1); if (found) return found; }
  } else if (object(value)) {
    if (value.error) invalid(JSON.stringify(value.error));
    // Structured image data has priority over explanatory content.
    for (const key of ['images', 'image_url', 'inline_data', 'inlineData', 'source']) {
      const part = value[key];
      if (object(part) && typeof part.data === 'string') return part.data;
      const found = chatImage(part, depth + 1); if (found) return found;
    }
    if (typeof value.b64_json === 'string') return value.b64_json;
    for (const key of ['url', 'content', 'text', 'message', 'choices', 'candidates', 'parts']) {
      const found = chatImage(value[key], depth + 1); if (found) return found;
    }
  }
  return undefined;
}

function partType(value: unknown): string | undefined {
  if (!object(value)) return;
  if (typeof value.type === 'string') return value.type;
  return ['image_url', 'b64_json', 'inline_data', 'inlineData', 'text'].find(name => Object.hasOwn(value, name));
}

/** SSE image fields may be split across multiple deltas, including base64 and URL strings. */
function mergeDelta(previous: unknown, next: unknown, key = ''): unknown {
  if (typeof next === 'string') return ['type', 'role', 'mime_type', 'mimeType'].includes(key) ? next : (typeof previous === 'string' ? previous : '') + next;
  if (Array.isArray(next)) {
    const result: unknown[] = Array.isArray(previous) ? [...previous] : [];
    const used = new Set<number>();
    let cursor = 0;
    for (const part of next) {
      let at = cursor;
      const type = partType(part);
      if (object(part) && typeof part.index === 'number') at = part.index;
      else if (type) {
        // Each unindexed part can continue one matching element from a previous frame.
        at = result.length;
        for (let i = result.length - 1; i >= 0; i--) {
          if (!used.has(i) && partType(result[i]) === type) { at = i; break; }
        }
      }
      if (!Number.isSafeInteger(at) || at < 0 || at > 10000) invalid('SSE 图片索引无效');
      result[at] = mergeDelta(result[at], part);
      used.add(at);
      cursor = at + 1;
    }
    return result;
  }
  if (object(next)) {
    const result = object(previous) ? { ...previous } : {};
    for (const [name, value] of Object.entries(next)) result[name] = mergeDelta(result[name], value, name);
    return result;
  }
  return next ?? previous;
}
async function collectChatSse(response: Response, signal: AbortSignal): Promise<unknown> {
  if (!response.body) invalid('SSE 响应为空');
  const reader = response.body.getReader(), decoder = new TextDecoder();
  let buffer = '', message: unknown = {}, done = false, finished = false;
  const abort = () => { void reader.cancel(); };
  signal.addEventListener('abort', abort, { once: true });
  const consume = (event: string) => {
    const data = event.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n').trim();
    if (!data) return;
    if (data === '[DONE]') { done = true; return; }
    let parsed: unknown;
    try { parsed = JSON.parse(data); } catch { invalid(`SSE JSON 无效：${data}`); }
    if (!object(parsed)) invalid(data);
    if (parsed.error) invalid(data);
    if (!Array.isArray(parsed.choices)) invalid(data);
    for (const choice of parsed.choices) {
      if (!object(choice) || choice.index !== undefined && choice.index !== 0) continue;
      if (choice.message !== undefined) message = choice.message;
      if (choice.delta !== undefined) message = mergeDelta(message, choice.delta);
      finished ||= Boolean(choice.finish_reason);
    }
  };
  try {
    signal.throwIfAborted();
    while (!done) {
      const chunk = await reader.read();
      signal.throwIfAborted();
      buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      let boundary: RegExpExecArray | null;
      while ((boundary = /\r?\n\r?\n/.exec(buffer))) {
        consume(buffer.slice(0, boundary.index));
        buffer = buffer.slice(boundary.index + boundary[0].length);
        if (done) break;
      }
      if (chunk.done) { if (buffer.trim() && !done) consume(buffer); break; }
    }
    if (!done && !finished) invalid('SSE 图片响应意外中断');
    return message;
  } finally {
    signal.removeEventListener('abort', abort);
    await reader.cancel();
    reader.releaseLock();
  }
}
const authHeaders = (secret: string): Record<string, string> => secret.trim() ? { Authorization: `Bearer ${secret}` } : {};
export async function generateOpenAiImage(request: GenerateImageRequest): Promise<GenerateImageResult> {
  const payload = buildOpenAiImagePayload(request), params = request.profile.openaiParams!;
  const connection = request.connection as OpenAiImageConnection;
  const endpoint = params.apiMode === 'images' && request.resolvedReferences?.length
    ? resolveOpenAiImageEditEndpoint(connection) : resolveOpenAiImageEndpoint(connection, params.apiMode);
  const scope = createRequestScope(request.signal, request.connection.timeoutMs);
  try {
    request.onPayloadReady?.(payload, endpoint);
    const response = await checkedFetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders(request.secret) }, body: JSON.stringify(payload), signal: scope.signal });
    let input: unknown;
    if (params.apiMode === 'chat') {
      const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
      const raw = contentType.includes('text/event-stream') || (params.stream && !contentType.includes('application/json'))
        ? await collectChatSse(response, scope.signal) : await response.json();
      input = chatImage(raw);
      if (!input) invalid(JSON.stringify(raw));
    } else input = await response.arrayBuffer();
    const image = await unpackNaiResponse(input, { signal: scope.signal, fetcher: checkedFetch });
    scope.signal.throwIfAborted();
    return { ...image, ...(extractImageDimensions(image) ?? request.dimensions), responseFormat: image.format, ...(typeof payload.seed === 'number' && Number.isFinite(payload.seed) ? { seed: payload.seed } : {}), payloadSent: payload, endpoint };
  } catch (error) { throw normalizeRequestError(error, scope); } finally { scope.dispose(); }
}
export async function fetchOpenAiImageModels(connection: OpenAiImageConnection, secret: string, signal?: AbortSignal): Promise<string[]> {
  const scope = createRequestScope(signal, connection.timeoutMs);
  try {
    const response = await checkedFetch(resolveOpenAiModelsEndpoint(connection), { headers: authHeaders(secret), signal: scope.signal });
    const parsed: unknown = await response.json();
    const rows = Array.isArray(parsed) ? parsed : object(parsed) && !parsed.error ? parsed.data ?? parsed.models : undefined;
    if (!Array.isArray(rows)) invalid(JSON.stringify(parsed));
    const models = rows.map(value => typeof value === 'string' ? value : object(value) && typeof value.id === 'string' ? value.id : undefined);
    if (models.some(model => !model?.trim())) invalid(JSON.stringify(parsed));
    scope.signal.throwIfAborted();
    return [...new Set(models as string[])];
  } catch (error) { throw normalizeRequestError(error, scope); } finally { scope.dispose(); }
}
