import type { AudioFormat } from '../core/types';
import type { UnpackedImage } from '../backends/types';
import { BackendError } from '../backends/types';
import { checkedFetch } from '../backends/nai';
import { getStHeaders } from './context';

export function isServerImagePath(path: string): boolean {
  if (typeof path !== 'string' || !path || path !== path.trim() || path.startsWith('//') || /[\\?#\x00-\x1f]/.test(path) || /^(?:data:|blob:|https?:)/i.test(path)) return false;
  let decoded: string;
  try { decoded = decodeURIComponent(path); } catch { return false; }
  if (decoded.split('/').some(segment => segment === '..' || segment === '.') || /[\\?#\x00-\x1f]/.test(decoded)) return false;
  return /^\/?(?:user\/)?images\/.+\.(?:png|jpe?g|webp)$/i.test(decoded);
}
export function bytesToBase64(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 0x8000) chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 0x8000)));
  return btoa(chunks.join(''));
}
export async function uploadImage(image: Pick<UnpackedImage, 'bytes' | 'extension'>, options: { signal?: AbortSignal; filename?: string; characterName?: string; headers?: Record<string, string> } = {}): Promise<string> {
  options.signal?.throwIfAborted();
  if (!image.bytes.length) throw new Error('不能上传空图片');
  const response = await checkedFetch('/api/images/upload', { method: 'POST', headers: { ...(options.headers ?? getStHeaders()), 'Content-Type': 'application/json' }, signal: options.signal,
    body: JSON.stringify({ image: bytesToBase64(image.bytes), format: image.extension, filename: options.filename ?? `sceneweave-${crypto.randomUUID()}.${image.extension}`, ch_name: options.characterName ?? 'SceneWeave' }) });
  const result: unknown = await response.json();
  options.signal?.throwIfAborted();
  const path = result && typeof result === 'object' && 'path' in result ? result.path : undefined;
  if (typeof path !== 'string' || !isServerImagePath(path)) throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '图片上传成功响应中缺少有效服务端路径', rawDetail: JSON.stringify(result) });
  return path;
}

export function isServerAudioPath(path: string): boolean {
  if (typeof path !== 'string' || !/^\/?user\/files\//.test(path) || /%2f/i.test(path)) return false;
  let decoded: string;
  try { decoded = decodeURIComponent(path); } catch { return false; }
  // Reject residual escapes too, so a second URL decode cannot introduce a separator or traversal.
  if (/[\\%:?#\x00-\x1f\x7f]/.test(decoded) || !/\.(mp3|ogg|opus|wav|m4a|aac)$/i.test(decoded)) return false;
  return decoded.replace(/^\/?user\/files\//, '').split('/').every(part =>
    part.length > 0 && part === part.trim() && part !== '.' && part !== '..');
}

export async function uploadAudio(audio: { bytes: Uint8Array; extension: AudioFormat },
  options: { signal?: AbortSignal; filename?: string; headers?: Record<string, string> } = {}): Promise<string> {
  options.signal?.throwIfAborted();
  if (!audio.bytes.length) throw new Error('不能上传空音频');
  const name = options.filename ?? `sceneweave-${crypto.randomUUID()}.${audio.extension}`;
  if (name.includes('/') || !isServerAudioPath('user/files/' + name)) throw new Error('音频文件名无效');
  const response = await checkedFetch('/api/files/upload', {
    method: 'POST', headers: { ...(options.headers ?? getStHeaders()), 'Content-Type': 'application/json' },
    signal: options.signal, body: JSON.stringify({ name, data: bytesToBase64(audio.bytes) }),
  });
  const result = await response.json();
  options.signal?.throwIfAborted();
  const path = [result?.path, result?.url].find(isServerAudioPath);
  if (!path) throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '音频上传响应缺少有效服务端路径' });
  return path.startsWith('/') ? path : '/' + path;
}

export function containsInlineAudio(text: string): boolean {
  // Traverse decoded payloads iteratively so deeply nested JSON cannot exhaust the call stack.
  const pending: unknown[] = [text];
  while (pending.length) {
    const value = pending.pop();
    if (value && typeof value === 'object') {
      for (const child of Object.values(value)) pending.push(child);
      continue;
    }
    if (typeof value !== 'string') continue;
    if (/^\s*[{["]/.test(value)) {
      try {
        const decoded: unknown = JSON.parse(value);
        if (decoded !== value) pending.push(decoded);
        continue;
      } catch { /* Truncated JSON still needs the raw Base64 checks below. */ }
    }
    if (/\b(?:data:(?:audio\/|[^,\s]*;base64,)|blob:)/i.test(value)
      || /^\s*data:(?:[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+(?:;[a-z0-9_.+-]+=[^\s,;]+)*)?(?:;base64)?,/i.test(value)) return true;
    if (/^[ \t]*data:/m.test(value)) {
      for (const event of value.split(/\r?\n\r?\n/)) {
        const lines: string[] = [];
        for (const [, data] of event.matchAll(/^[ \t]*data: ?(.*)$/gm)) {
          if (data && data.trim() !== '[DONE]') lines.push(data);
        }
        if (lines.length) pending.push(lines.join('\n'));
      }
    }
    const unfolded = value.replace(/(?:\\r|\\n|[\r\n])+[ \t]*/g, '');
    if (/[A-Za-z0-9+/]{256}/.test(unfolded)
      || /(?:^|[^A-Za-z0-9+/])(?:SUQz|T2dnUw|UklGR|T3B1c0hlYWQ)[A-Za-z0-9+/]*={0,2}(?:$|[^A-Za-z0-9+/=])/.test(unfolded)) return true;
    for (const match of unfolded.matchAll(/(?:^|[^:A-Za-z0-9+/])(\/[+/][A-Za-z0-9+/]{6,}={0,2})(?=$|[^A-Za-z0-9+/=])/g)) {
      const candidate = match[1]!;
      // Some payloads append padding even after a complete Base64 quartet.
      const token = candidate.length % 4 === 0 ? candidate : candidate.replace(/={1,2}$/, '');
      if (token.length % 4 !== 0) continue;
      // Ignore UNC or protocol-relative file paths such as //MyServer/share/abc.wav.
      const trailing = unfolded.slice((match.index ?? 0) + match[0].length);
      if (token.startsWith('//') && token.indexOf('/', 2) !== -1
        && (/^\.[A-Za-z0-9]{1,8}(?:$|[^A-Za-z0-9])/.test(trailing)
          || (token.length < 64 && /^\/\/[A-Za-z][A-Za-z0-9]*(?:\/[A-Za-z0-9]+)+$/.test(token)))) continue;
      const header = atob(token.slice(0, 4));
      const b0 = header.charCodeAt(0);
      const b1 = header.charCodeAt(1);
      const b2 = header.charCodeAt(2);
      if (b0 === 0xff && (b1 & 0xe0) === 0xe0 && (b1 & 0x18) !== 0x08 && (b1 & 0x06) !== 0
        && (b2 & 0xf0) !== 0xf0 && (b2 & 0x0c) !== 0x0c) return true;
    }
  }
  return false;
}

export function assertNoInlineAudio(value: unknown): void {
  if (typeof value === 'string' && containsInlineAudio(value)) throw new Error('禁止内嵌音频 Base64、DataURL 或 BlobURL');
  if (!value || typeof value !== 'object') return;
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer || value instanceof Blob) throw new Error('禁止内嵌音频字节');
  for (const [key, child] of Object.entries(value)) {
    if (/^(?:(?:ref[_-]?)?audio[_-]?)?(?:base64|b64|bytes)$/i.test(key)) throw new Error('禁止内嵌音频字节');
    assertNoInlineAudio(child);
  }
}
