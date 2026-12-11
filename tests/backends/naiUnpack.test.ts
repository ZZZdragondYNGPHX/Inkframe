import { afterEach, describe, expect, it } from 'vitest';
import { zipSync } from 'fflate';
import { unpackNaiResponse } from '../../src/backends/naiUnpack';

const encoded = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const png = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

function zip64(bytes: Uint8Array): Uint8Array {
  const end = bytes.length - 22;
  const old = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const result = new Uint8Array(bytes.length + 76);
  result.set(bytes.subarray(0, end));
  const view = new DataView(result.buffer);
  view.setUint32(end, 0x06064b50, true);
  view.setBigUint64(end + 4, 44n, true);
  view.setUint16(end + 12, 45, true); view.setUint16(end + 14, 45, true);
  view.setBigUint64(end + 24, 1n, true); view.setBigUint64(end + 32, 1n, true);
  view.setBigUint64(end + 40, BigInt(old.getUint32(end + 12, true)), true);
  view.setBigUint64(end + 48, BigInt(old.getUint32(end + 16, true)), true);
  view.setUint32(end + 56, 0x07064b50, true);
  view.setBigUint64(end + 64, BigInt(end), true); view.setUint32(end + 72, 1, true);
  result.set(bytes.subarray(end), end + 76);
  view.setUint16(end + 76 + 8, 0xffff, true); view.setUint16(end + 76 + 10, 0xffff, true);
  view.setUint32(end + 76 + 12, 0xffffffff, true); view.setUint32(end + 76 + 16, 0xffffffff, true);
  return result;
}

describe('NAI 多格式解包', () => {
  it('直接 PNG、ZIP 和 ZIP64 依据魔数解包', async () => {
    expect((await unpackNaiResponse(png)).format).toBe('PNG');
    const zipped = zipSync({ 'image.png': png });
    expect((await unpackNaiResponse(zipped)).format).toBe('ZIP/PNG');
    expect((await unpackNaiResponse(zip64(zipped))).bytes).toEqual(png);
  });
  it('识别静态 JPEG / WebP 并拒绝缺少图像区块的伪造数据', async () => {
    const jpeg = '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
    const webp = 'UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAgA0JaQAA3AA/vuUAAA=';
    expect((await unpackNaiResponse(jpeg)).mimeType).toBe('image/jpeg');
    expect((await unpackNaiResponse(webp)).mimeType).toBe('image/webp');
    await expect(unpackNaiResponse(new Uint8Array([255, 216, 255, 224, 0, 4, 0, 0, 0, 0, 255, 217]))).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    const damaged = Uint8Array.from(atob(webp), char => char.charCodeAt(0)); damaged[23] = 0;
    await expect(unpackNaiResponse(damaged)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
  it('支持 Base64、DataURL 与多种 JSON 容器', async () => {
    for (const response of [encoded, `data:image/png;base64,${encoded}`, { b64_json: encoded }, { base64: encoded }, { image: encoded }, { data: [{ b64_json: encoded }] }, { images: [{ image: encoded }] }]) {
      expect((await unpackNaiResponse(typeof response === 'object' ? JSON.stringify(response) : response)).bytes).toEqual(png);
    }
  });
  it('JSON URL 获取图片且不将鉴权头泄露到图床', async () => {
    let seen: RequestInit | undefined;
    globalThis.fetch = async (_url, init) => { seen = init; return new Response(png); };
    expect((await unpackNaiResponse({ data: [{ url: 'https://images.example/image.png' }] })).bytes).toEqual(png);
    expect(seen?.headers).toBeUndefined();
  });
  it('错误 JSON、HTML 错误页和损坏图片明确报错并保留原文', async () => {
    await expect(unpackNaiResponse('<html>Gateway 524 timeout</html>')).rejects.toMatchObject({ code: 'INVALID_RESPONSE', rawDetail: '<html>Gateway 524 timeout</html>' });
    await expect(unpackNaiResponse('{"error":{"message":"余额不足"}}')).rejects.toMatchObject({ rawDetail: '{"error":{"message":"余额不足"}}' });
    await expect(unpackNaiResponse('{"images":')).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    await expect(unpackNaiResponse(png.slice(0, 30))).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    const corrupted = png.slice(); corrupted[45] = corrupted[45]! ^ 1;
    await expect(unpackNaiResponse(corrupted)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
    await expect(unpackNaiResponse(new Uint8Array([80, 75, 3, 4, 0]))).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
