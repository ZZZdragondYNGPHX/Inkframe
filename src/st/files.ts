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
    body: JSON.stringify({ image: bytesToBase64(image.bytes), format: image.extension, filename: options.filename ?? `inkframe-${crypto.randomUUID()}.${image.extension}`, ch_name: options.characterName ?? 'Inkframe' }) });
  const result: unknown = await response.json();
  options.signal?.throwIfAborted();
  const path = result && typeof result === 'object' && 'path' in result ? result.path : undefined;
  if (typeof path !== 'string' || !isServerImagePath(path)) throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '图片上传成功响应中缺少有效服务端路径', rawDetail: JSON.stringify(result) });
  return path;
}
