import { afterEach, describe, expect, it } from 'vitest';
import { createDefaultSettings } from '../../src/core/presets';
import { NAI_V5_HEAVY_UC } from '../../src/core/promptAssemble';
import { NAI_MODEL_IDS, type NaiModelId } from '../../src/core/types';
import { buildNaiPayload, checkedFetch, generateNaiImage, resolveNaiEndpoint } from '../../src/backends/nai';
import type { GenerateImageRequest } from '../../src/backends/types';

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });
function request(): GenerateImageRequest {
  const settings = createDefaultSettings();
  return { profile: settings.profiles[0]!, connection: settings.imageConnections[0]!, secret: 'secret', prompt: { positive: 'scene', negative: 'custom UC', charCaptions: [{ positive: 'character', negative: 'bad hands' }] }, dimensions: { width: 832, height: 1216 }, seed: 42, signal: new AbortController().signal };
}
describe('NAI 协议', () => {
  it('严格允许五个模型，V4.5 与 V5 参数版本、调度和统一分栏均正确', () => {
    for (const model of NAI_MODEL_IDS) {
      const input = request(); input.profile.naiParams!.model = model; input.profile.naiParams!.noiseSchedule = 'exponential';
      const payload = buildNaiPayload(input);
      expect(payload.parameters.params_version).toBe(model.startsWith('nai-diffusion-5-') ? 4 : 3);
      expect(payload.parameters.noise_schedule).toBe(model.startsWith('nai-diffusion-5-') ? 'karras' : 'exponential');
      expect(payload.parameters.straight_alpha).toBe(model.startsWith('nai-diffusion-5-') ? true : undefined);
      expect(payload.parameters.v4_prompt.use_coords).toBe(false);
      expect(payload.parameters.v4_prompt.caption.char_captions[0]?.char_caption).toBe('character');
    }
    const input = request(); input.profile.naiParams!.model = 'nai-diffusion-4-full' as NaiModelId;
    expect(() => buildNaiPayload(input)).toThrow('V4.5 / V5');
  });
  it('V5 Medium 不接受草稿覆盖硬锁参数、公共 UC 或角色负面词', () => {
    const input = request();
    Object.assign(input.profile.naiParams!, { model: 'nai-diffusion-5-full-medium', steps: 50, sampler: 'ddim', cfgRescale: 0.9, noiseSchedule: 'polyexponential' });
    const params = buildNaiPayload(input).parameters;
    expect(params).toMatchObject({ steps: 14, sampler: 'k_euler_ancestral', cfg_rescale: 0, noise_schedule: 'karras', negative_prompt: NAI_V5_HEAVY_UC, params_version: 4, straight_alpha: true });
    expect(params.v4_negative_prompt.caption).toEqual({ base_caption: NAI_V5_HEAVY_UC, char_captions: [{ char_caption: '', centers: [{ x: 0.5, y: 0.5 }] }] });
    expect(buildNaiPayload({ ...request(), seed: 3_270_285_224_280_546 }).parameters.seed).toBeLessThanOrEqual(4_294_967_295);
  });
  it('端点自动补全仅追加一次，关闭时保留原路径', () => {
    const connection = { id: 'x', name: 'NAI', type: 'nai' as const, endpoint: 'https://nai.example/prefix/', autoAppendPath: true, timeoutMs: 120000 };
    expect(resolveNaiEndpoint(connection)).toBe('https://nai.example/prefix/ai/generate-image');
    expect(resolveNaiEndpoint({ ...connection, endpoint: 'https://image.novelai.net' })).toBe('https://image.novelai.net/ai/generate-image');
    expect(resolveNaiEndpoint({ ...connection, endpoint: 'https://image.novelai.net/' })).toBe('https://image.novelai.net/ai/generate-image');
    expect(resolveNaiEndpoint({ ...connection, endpoint: 'https://proxy.test/v1/' })).toBe('https://proxy.test/v1/ai/generate-image');
    expect(resolveNaiEndpoint({ ...connection, endpoint: 'https://nai.example/ai/generate-image?x=1' })).toBe('https://nai.example/ai/generate-image?x=1');
    expect(resolveNaiEndpoint({ ...connection, endpoint: 'https://nai.example/custom', autoAppendPath: false })).toBe('https://nai.example/custom');
  });
  it('429 读取 Retry-After，401/403 给鉴权错误，网络异常提示 CORS，均不重试', async () => {
    let calls = 0;
    globalThis.fetch = async () => { calls++; return new Response('quota exhausted', { status: 429, headers: { 'Retry-After': '12' } }); };
    await expect(generateNaiImage(request())).rejects.toMatchObject({ code: 'RATE_LIMIT', retryAfterSec: 12, rawDetail: 'quota exhausted' });
    expect(calls).toBe(1);
    for (const status of [401, 403]) {
      globalThis.fetch = async () => new Response('bad key', { status });
      await expect(checkedFetch('https://nai.example', {})).rejects.toMatchObject({ code: 'AUTH', httpStatus: status });
    }
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    await expect(generateNaiImage(request())).rejects.toMatchObject({ code: 'CORS', userMessage: expect.stringContaining('反向代理') });
  });
  it('fetch 忽略 AbortSignal 的迟到结果也会被丢弃', async () => {
    const controller = new AbortController();
    let finish!: (response: Response) => void;
    globalThis.fetch = async () => new Promise<Response>(resolve => { finish = resolve; });
    const pending = generateNaiImage({ ...request(), signal: controller.signal });
    const assertion = expect(pending).rejects.toMatchObject({ code: 'CANCELLED' });
    controller.abort(); finish(new Response('ignored late data'));
    await assertion;
  });
});
