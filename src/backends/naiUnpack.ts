import { unzipSync } from 'fflate';
import { BackendError, type UnpackedImage } from './types';

const decoder = new TextDecoder();
function invalid(rawDetail: string): never {
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '生图服务未返回有效图片，请查看错误原文', rawDetail });
}
const ascii = (data: Uint8Array, start: number, length: number) => String.fromCharCode(...data.subarray(start, start + length));
function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function detectImage(bytes: Uint8Array): UnpackedImage | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes[0] === 137 && ascii(bytes, 1, 7) === 'PNG\r\n\x1a\n') {
    let at = 8;
    let hasData = false;
    let ended = false;
    while (at + 12 <= bytes.length) {
      const length = view.getUint32(at);
      const type = ascii(bytes, at + 4, 4);
      if (at + length + 12 > bytes.length || crc32(bytes.subarray(at + 4, at + 8 + length)) !== view.getUint32(at + 8 + length)) invalid('PNG 数据损坏（区块长度或 CRC 错误）');
      if (at === 8 && (type !== 'IHDR' || length !== 13 || !view.getUint32(at + 8) || !view.getUint32(at + 12))) invalid('PNG 缺少有效 IHDR');
      hasData ||= type === 'IDAT';
      at += length + 12;
      if (type === 'IEND') { ended = length === 0 && at === bytes.length; break; }
    }
    if (!hasData || !ended) invalid('PNG 数据不完整');
    return { bytes, mimeType: 'image/png', extension: 'png', format: 'PNG' };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    let at = 2;
    let frame = false;
    let scan = false;
    let ended = false;
    while (at < bytes.length) {
      if (bytes[at++] !== 0xff) invalid('JPEG 区块标记损坏');
      while (bytes[at] === 0xff) at++;
      const marker = bytes[at++];
      if (marker === 0xd9) { ended = at === bytes.length; break; }
      if (marker === 0x01 || (marker !== undefined && marker >= 0xd0 && marker <= 0xd7)) continue;
      if (marker === undefined || at + 2 > bytes.length) invalid('JPEG 数据不完整');
      const size = view.getUint16(at);
      if (size < 2 || at + size > bytes.length) invalid('JPEG 区块长度错误');
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        if (size < 8 || !view.getUint16(at + 3) || !view.getUint16(at + 5)) invalid('JPEG 帧尺寸无效');
        frame = true;
      }
      at += size;
      if (marker === 0xda) {
        if (!frame || size < 6) invalid('JPEG 扫描区块无效');
        scan = true;
        // Entropy data escapes FF as FF00; restart markers carry no length.
        while (at < bytes.length) {
          if (bytes[at] !== 0xff) { at++; continue; }
          const next = bytes[at + 1];
          if (next === 0 || (next !== undefined && next >= 0xd0 && next <= 0xd7)) { at += 2; continue; }
          break;
        }
      }
    }
    if (!frame || !scan || !ended) invalid('JPEG 数据不完整');
    return { bytes, mimeType: 'image/jpeg', extension: 'jpg', format: 'JPEG' };
  }
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    if (bytes.length < 20 || view.getUint32(4, true) + 8 !== bytes.length) invalid('WebP 数据损坏');
    let at = 12;
    let image = false;
    while (at + 8 <= bytes.length) {
      const type = ascii(bytes, at, 4);
      const size = view.getUint32(at + 4, true);
      if (type === 'ANIM' || type === 'ANMF' || (type === 'VP8X' && (bytes[at + 8]! & 2))) invalid('不支持动态 WebP');
      if (size === 0 || at + 8 + size > bytes.length) invalid('WebP 区块损坏');
      if (type === 'VP8 ' && (size < 10 || ascii(bytes, at + 11, 3) !== '\x9d\x01\x2a')) invalid('WebP VP8 帧损坏');
      if (type === 'VP8L' && (size < 5 || bytes[at + 8] !== 0x2f)) invalid('WebP VP8L 帧损坏');
      image ||= type === 'VP8 ' || type === 'VP8L';
      at += 8 + size + (size % 2);
    }
    if (!image || at !== bytes.length) invalid('WebP 缺少有效图像区块');
    return { bytes, mimeType: 'image/webp', extension: 'webp', format: 'WebP' };
  }
  return undefined;
}

export interface UnpackOptions { signal?: AbortSignal; fetcher?: (url: string, init: RequestInit) => Promise<Response> }
export async function unpackNaiResponse(input: unknown, options: UnpackOptions = {}, depth = 0): Promise<UnpackedImage> {
  options.signal?.throwIfAborted();
  if (depth > 6) invalid('图片响应嵌套层数过多');
  if (input instanceof ArrayBuffer) input = new Uint8Array(input);
  if (input instanceof Uint8Array) {
    const image = detectImage(input);
    if (image) return image;
    if (input[0] === 0x50 && input[1] === 0x4b && [3, 5, 6].includes(input[2] ?? -1)) {
      let entries: Record<string, Uint8Array>;
      try { entries = unzipSync(input); } catch (error) { invalid(`ZIP / ZIP64 解包失败：${String(error)}`); }
      for (const bytes of Object.values(entries!)) {
        const found = detectImage(bytes);
        if (found) return { ...found, format: `ZIP/${found.format}` };
      }
      invalid('ZIP 中没有有效图片');
    }
    input = decoder.decode(input);
  }
  if (typeof input === 'string') {
    const text = input.trim();
    if (/^<(!doctype|html|head|body)\b/i.test(text) || /^</.test(text)) invalid(text);
    if (/^[\[{]/.test(text) || text.startsWith('"')) {
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { invalid(text); }
      const image = await unpackNaiResponse(parsed, options, depth + 1);
      return { ...image, format: `JSON/${image.format}` };
    }
    if (/^https?:\/\//i.test(text)) {
      const response = await (options.fetcher ?? fetch)(text, { signal: options.signal });
      if (!response.ok) invalid(`图片 URL HTTP ${response.status}: ${await response.text()}`);
      const image = await unpackNaiResponse(await response.arrayBuffer(), options, depth + 1);
      return { ...image, format: `URL/${image.format}` };
    }
    const dataUrl = /^data:image\/(?:png|jpe?g|webp);base64,([\s\S]+)$/i.exec(text);
    const base64 = (dataUrl?.[1] ?? text).replace(/\s/g, '');
    if (base64.length >= 8 && base64.length % 4 !== 1 && /^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      let bytes: Uint8Array;
      try { bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0)); } catch { invalid(text); }
      if (!(bytes![0] === 137 || bytes![0] === 0xff || ascii(bytes!, 0, 4) === 'RIFF' || ascii(bytes!, 0, 2) === 'PK')) invalid(text);
      const image = await unpackNaiResponse(bytes!, options, depth + 1);
      return { ...image, format: `${dataUrl ? 'DataURL' : 'Base64'}/${image.format}` };
    }
    invalid(text || '响应为空');
  }
  if (typeof input === 'object' && input !== null) {
    if (Array.isArray(input)) {
      if (!input.length) invalid('图片数组为空');
      return unpackNaiResponse(input[0], options, depth + 1);
    }
    const value = input as Record<string, unknown>;
    if (value.error || value.errors || (value.message && !value.image && !value.data && !value.images && !value.base64 && !value.b64_json && !value.url)) invalid(JSON.stringify(value));
    for (const key of ['b64_json', 'base64', 'image', 'url', 'data', 'images']) {
      if (value[key] !== undefined) return unpackNaiResponse(value[key], options, depth + 1);
    }
    invalid(JSON.stringify(value));
  }
  invalid('无法识别生图响应');
}
