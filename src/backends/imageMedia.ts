import type { ImageDimensions, VisualReference } from '../core/types';
import { bytesToBase64, containsInlineAudio, isServerImagePath } from '../st/files';
import { sanitizeSecrets } from '../state/secrets';
import { unpackNaiResponse } from './naiUnpack';
import { BackendError, type ResolvedVisualReference, type UnpackedImage } from './types';

export function extractImageDimensions(image: UnpackedImage): ImageDimensions | undefined {
  const bytes = image.bytes, view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const valid = (width: number, height: number) => width > 0 && height > 0 ? { width, height } : undefined;
  if (image.mimeType === 'image/png' && bytes.length >= 24) return valid(view.getUint32(16), view.getUint32(20));
  if (image.mimeType === 'image/jpeg') {
    let at = 2;
    while (at + 4 <= bytes.length) {
      if (bytes[at++] !== 0xff) break;
      while (bytes[at] === 0xff) at++;
      const marker = bytes[at++];
      if (marker === undefined || marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || marker >= 0xd0 && marker <= 0xd7) continue;
      if (at + 2 > bytes.length) break;
      const size = view.getUint16(at);
      if (size < 2 || at + size > bytes.length) break;
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && size >= 8) return valid(view.getUint16(at + 5), view.getUint16(at + 3));
      at += size;
    }
  }
  if (image.mimeType === 'image/webp') {
    const ascii = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
    for (let at = 12; at + 8 <= bytes.length;) {
      const size = view.getUint32(at + 4, true), data = at + 8;
      if (data + size > bytes.length) break;
      if (ascii(at) === 'VP8X' && size >= 10) {
        const uint24 = (offset: number) => bytes[offset]! | bytes[offset + 1]! << 8 | bytes[offset + 2]! << 16;
        return valid(1 + uint24(data + 4), 1 + uint24(data + 7));
      }
      if (ascii(at) === 'VP8 ' && size >= 10) return valid(view.getUint16(data + 6, true) & 0x3fff, view.getUint16(data + 8, true) & 0x3fff);
      if (ascii(at) === 'VP8L' && size >= 5) {
        const bits = view.getUint32(data + 1, true);
        return valid((bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1);
      }
      at = data + size + size % 2;
    }
  }
  return undefined;
}

type LoadOptions = { signal?: AbortSignal; fetcher?: typeof fetch };

export async function loadVisualReference(ref: VisualReference, { signal, fetcher }: LoadOptions = {}): Promise<ResolvedVisualReference> {
  signal?.throwIfAborted();
  if (!isServerImagePath(ref.path)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '参考图必须使用酒馆服务端图片路径' });
  const response = await (fetcher ?? fetch)(ref.path, { signal, mode: 'same-origin', redirect: 'error' });
  signal?.throwIfAborted();
  if (!response.ok) throw new BackendError({ code: 'HTTP_ERROR', httpStatus: response.status, userMessage: `参考图读取失败（HTTP ${response.status}）` });
  const bytes = new Uint8Array(await response.arrayBuffer());
  signal?.throwIfAborted();
  // Only raw images may enter the unpacker here. Its generation response formats include remote URLs.
  const header = String.fromCharCode(...bytes.subarray(0, 12));
  if (!/^(?:\x89PNG\r\n\x1a\n|\xff\xd8\xff|RIFF[\s\S]{4}WEBP)/.test(header)) {
    throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '参考图必须为 PNG、JPEG 或 WebP 图片' });
  }
  const image = await unpackNaiResponse(bytes, { signal });
  signal?.throwIfAborted();
  const dimensions = extractImageDimensions(image);
  if (!dimensions) throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '无法读取参考图尺寸' });
  const { id, role, path, characterId, strength, fidelity, required, label } = ref;
  return { id, role, path, characterId, strength, fidelity, required, label, bytes, mimeType: image.mimeType, ...dimensions, base64: bytesToBase64(bytes) };
}

export async function loadVisualReferences(refs: readonly VisualReference[], options: LoadOptions = {}): Promise<ResolvedVisualReference[]> {
  return Promise.all(refs.map(async ref => {
    try { return await loadVisualReference(ref, options); }
    catch (error) {
      options.signal?.throwIfAborted();
      // Preserve slot numbering. Dropping a failed reference could bind another character's image.
      if (!ref.required) throw error;
      const reason = error instanceof BackendError ? error.userMessage : '请检查图片是否可访问';
      throw new BackendError({ code: 'CONFIG_ERROR', userMessage: `必需参考图「${ref.label || ref.id}」加载失败，${reason}`, cause: error });
    }
  }));
}

export function toDataUrl(ref: Pick<ResolvedVisualReference, 'mimeType' | 'base64'>): string {
  return `data:${ref.mimeType};base64,${ref.base64}`;
}

export async function normalizeNaiReferenceBase64(ref: ResolvedVisualReference): Promise<string> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function' || typeof HTMLCanvasElement === 'undefined') return ref.base64;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return ref.base64;
  const bitmap = await createImageBitmap(new Blob([ref.bytes.slice()], { type: ref.mimeType }));
  try {
    const { width, height } = bitmap;
    canvas.width = width === height ? 1472 : width > height ? 1536 : 1024;
    canvas.height = width === height ? 1472 : width > height ? 1024 : 1536;
    const scale = Math.min(canvas.width / width, canvas.height / height);
    const w = width * scale, h = height * scale;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return canvas.toDataURL('image/png').split(',')[1] || ref.base64;
  } finally { bitmap.close(); }
}

const imageField = /^(?:director_reference_images|reference_image_multiple|(?:reference_|init_|input_|base_|mask_|ref_)?images?|mask|image_url|b64_json|base64|image_base64|data)$/i;
const imageDataUrl = /^data:(image\/(?:png|jpe?g|webp));base64,([a-z0-9+/\s]+={0,2})$/i;

function encodedImageType(encoded: string) {
  if (encoded.startsWith('iVBORw0KGgo')) return 'image/png';
  if (encoded.startsWith('/9j/')) return 'image/jpeg';
  if (encoded.startsWith('UklGR')) return 'image/webp';
}

function imageSummary(data: string | Uint8Array, mime?: string) {
  const mimeType = mime?.toLowerCase().replace('image/jpg', 'image/jpeg') ??
    encodedImageType(typeof data === 'string' ? data : bytesToBase64(data.subarray(0, 12))) ?? 'image/unknown';
  let hash = 2166136261;
  let byteLength: number;
  if (typeof data === 'string') {
    const encoded = data.replace(/\s/g, '');
    const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0;
    byteLength = Math.floor((encoded.length - padding) * 3 / 4);
    for (let i = 0; i < encoded.length; i++) hash = Math.imul(hash ^ encoded.charCodeAt(i), 16777619);
  } else {
    byteLength = data.byteLength;
    for (const byte of data) hash = Math.imul(hash ^ byte, 16777619);
  }
  return { __inkframeImageRedacted: true, mimeType, byteLength, digest: (hash >>> 0).toString(16).padStart(8, '0') };
}

interface DebugUsage { [key: string]: number | DebugUsage }
const safeUsageKey = /^(?!constructor$|prototype$|__proto__$)[a-z][a-z0-9_]{0,47}$/i;
function isDebugObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function mergeDebugUsage(value: Record<string, unknown>, usage?: DebugUsage, nested = false): DebugUsage | undefined {
  for (const [key, item] of Object.entries(value)) {
    if (!safeUsageKey.test(key)) continue;
    let stat: number | DebugUsage | undefined;
    if (typeof item === 'number' && Number.isFinite(item)) stat = item;
    else if (!nested && isDebugObject(item)) {
      const previous = usage?.[key];
      stat = mergeDebugUsage(item, typeof previous === 'object' ? previous : undefined, true);
    }
    if (stat !== undefined) {
      usage ??= Object.create(null) as DebugUsage;
      usage[key] = stat;
    }
  }
  return usage;
}

// Errors and imported log values can still contain SSE without the provider's assembled response.
function reassembleDebugSse(raw: string) {
  const fragments = new Map<string, string[]>();
  let frameCount = 0;
  let fragmentCount = 0, hasUnknownFrame = false;
  let finishReason: string | undefined, usage: DebugUsage | undefined, errorCode: string | number | undefined;
  function append(channel: string, value: string) {
    if (!fragments.has(channel)) fragments.set(channel, []);
    fragments.get(channel)!.push(value);
    fragmentCount++;
  }
  function collect(key: string, value: unknown) {
    if (typeof value !== 'string') return;
    const channel = !key || /^(?:content|delta|chunk|fragment|output_text)$/.test(key) ? 'text'
      : key === 'reasoning_content' || key === 'thinking' ? 'reasoning' : key;
    if (!/^(?:text|reasoning|url|image_url|data|b64_json|base64|reply)$/.test(channel)) return;
    append(channel, value);
  }
  function visit(key: string, value: unknown, depth = 0): void {
    if (depth > 64) return;
    if (key === 'usage' || key === 'usageMetadata') {
      if (isDebugObject(value)) usage = mergeDebugUsage(value, usage);
    } else if (depth === 1 && key === 'error') {
      if (typeof value === 'string') append('error', value);
      if (!isDebugObject(value)) return;
      if (typeof value.message === 'string') append('error', value.message);
      for (const code of [value.code, value.type, value.status]) {
        if ((typeof code === 'string' && /^[a-z0-9_.:-]{1,48}$/i.test(code)) || (typeof code === 'number' && Number.isFinite(code))) {
          errorCode = code;
          break;
        }
      }
    } else if (value && typeof value === 'object') {
      for (const [name, item] of Object.entries(value)) visit(name, item, depth + 1);
    } else if (key === 'finish_reason' || key === 'finishReason' || key === 'stop_reason') {
      if (typeof value === 'string' && value.trim() && /^[a-z0-9_ -]{1,40}$/i.test(value)) finishReason = value;
    } else collect(key, value);
  }
  // An interrupted stream can start with an error label on the first data line.
  const stream = raw.replace(/^(?![ \t]*data:)[^\r\n]*?[：:][ \t]*(?=data:(?!image\/))/i, '');
  for (const block of stream.split(/\r?\n[ \t]*\r?\n/)) {
    const data = Array.from(block.matchAll(/^[ \t]*data: ?([^\r\n]*)/gim), match => match[1]).join('\n');
    if (!data || data.trim() === '[DONE]') continue;
    frameCount++;
    if (/^\s*[[{"]/.test(data)) {
      const before = fragmentCount;
      try { visit('', JSON.parse(data)); }
      catch {
        // A dropped connection can cut a string or its enclosing object short.
        for (const field of data.matchAll(/"(\w+)"\s*:\s*"((?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*)/g)) {
          collect(field[1]!, JSON.parse('"' + field[2] + '"'));
        }
      }
      if (fragmentCount === before) hasUnknownFrame = true;
      continue;
    }
    collect('', data);
  }
  if (frameCount < 2 || (!hasUnknownFrame && fragmentCount === fragments.size && !finishReason && !usage && errorCode === undefined && !fragments.has('error'))) return;
  return { __inkframeSseRedacted: true, frameCount, byteLength: new TextEncoder().encode(raw).length,
    ...Object.fromEntries([...fragments].map(([key, parts]) => [key, parts.join('')])),
    ...(finishReason ? { finishReason } : {}), ...(usage ? { usage } : {}), ...(errorCode !== undefined ? { errorCode } : {}) };
}

export function sanitizeDebugValue(value: unknown): unknown {
  const seen = new WeakSet<object>();
  function walk(entry: unknown, key: string, depth: number, frame = false): unknown {
    if (depth > 64) return '[Depth limit]';
    if (typeof entry === 'string') {
      const trimmed = entry.trim();
      const url = imageDataUrl.exec(trimmed);
      if (url) return imageSummary(url[2]!, url[1]);
      if ((encodedImageType(trimmed) || imageField.test(key) && trimmed.length >= 256 || frame && (key === 'b64_json' || trimmed.length >= 128))
        && /^[a-z0-9+/\s]+={0,2}$/i.test(trimmed)) {
        return imageSummary(trimmed);
      }
      // Raw responses and proxied workflows may contain another serialized payload.
      if (/^[[{"]/.test(trimmed) && (frame || entry.length >= 256 || /data:image\/|iVBORw0KGgo|\/9j\/|UklGR|b64_json/i.test(entry))) {
        let parsed: unknown;
        try { parsed = JSON.parse(entry); } catch { /* Partial responses are handled as text below. */ }
        if (parsed !== undefined) return JSON.stringify(walk(parsed, key, depth + 1, frame));
      }
      let text = entry;
      if (!frame && /(?:^|[：:])[ \t]*data:(?!image\/)/im.test(entry)) {
        const assembled = reassembleDebugSse(entry);
        if (assembled) return JSON.stringify(sanitizeSecrets(walk(assembled, '', depth + 1, true)));
        // Independent events (e.g. a single error followed by [DONE]) have no fragmented fields.
        text = text.replace(/^([ \t]*data:[ \t]*)(?!image\/)([^\r\n]*)/gim, (_, prefix: string, data: string) => {
          const cleaned = walk(data, '', depth + 1, true);
          return prefix + (typeof cleaned === 'string' ? cleaned : JSON.stringify(cleaned));
        });
      }
      text = text.replace(/data:(image\/(?:png|jpe?g|webp));base64,([a-z0-9+/\s]+={0,2})/gi,
        (_, mime: string, data: string) => JSON.stringify(imageSummary(data, mime)))
        .replace(/data:audio\/[^,\s]+,[a-z0-9+/\s%]*={0,2}/gi, '[audio]')
        .replace(/(?:iVBORw0KGgo|\/9j\/|UklGR)[A-Za-z0-9+/]*={0,2}/g, data => JSON.stringify(imageSummary(data)));
      if (frame) {
        text = text.replace(/[A-Za-z0-9+/]{128,}={0,2}/g, data => JSON.stringify(imageSummary(data)));
        if (containsInlineAudio(text)) return '[audio]';
      }
      return text;
    }
    if (!entry || typeof entry !== 'object') return entry;
    if (entry instanceof Uint8Array) return imageSummary(entry);
    if (seen.has(entry)) return '[Circular]';
    seen.add(entry);
    const result = Array.isArray(entry)
      ? entry.map(item => walk(item, key, depth + 1, frame))
      : Object.fromEntries(Object.entries(entry).map(([name, item]) => [name, walk(item, name, depth + 1, frame)]));
    seen.delete(entry);
    return result;
  }
  return walk(value, '', 0);
}
