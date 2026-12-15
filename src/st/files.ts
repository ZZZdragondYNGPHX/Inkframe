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
  if (/\b(?:data:(?:audio\/|[^,\s]*;base64,)|blob:)|^\s*data:/i.test(text)) return true;
  // Match folded Base64 and embedded blocks without collapsing ordinary spaces in prose.
  const unfolded = text.replace(/[\r\n]/g, '');
  return /(?:^|[^a-z0-9+/])(?:SUQz|T2dnUw|UklGR|T3B1c0hlYWQ|\/\/[u-z])[a-z0-9+/]*={0,2}(?:$|\s)/i.test(unfolded)
    || /[a-z0-9+/]{256}/i.test(unfolded);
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
