import { NAI_MODEL_IDS, type NaiConnection } from '../core/types';
import { joinPromptParts } from '../core/charExpand';
import { normalizeShotSubjectCenter, resolveEffectiveNaiModel } from '../core/director';
import { NAI_V5_HEAVY_UC } from '../core/promptAssemble';
import { sanitizeSecrets } from '../state/secrets';
import { BackendError, type GenerateImageRequest, type GenerateImageResult } from './types';
import { normalizeNaiReferenceBase64 } from './imageMedia';
import { unpackNaiResponse } from './naiUnpack';

export function resolveNaiEndpoint(connection: NaiConnection): string {
  const url = new URL(connection.endpoint);
  if (!['https:', 'http:'].includes(url.protocol)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'NAI 地址必须为 HTTP(S) URL' });
  const path = url.pathname.replace(/\/+$/, '');
  if (connection.autoAppendPath && !path.endsWith('/ai/generate-image')) url.pathname = path + '/ai/generate-image';
  return url.toString();
}

export function normalizeNaiSeed(seed: number): number {
  if (!Number.isFinite(seed)) return 0;
  return (Math.trunc(Math.abs(seed)) >>> 0);
}

export function randomNaiSeed(): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0]!;
}

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function preciseReferences(request: GenerateImageRequest) {
  return (request.resolvedReferences ?? []).filter(ref => ref.role !== 'base' && ref.role !== 'mask');
}

export function buildNaiPayload(request: GenerateImageRequest) {
  const params = request.profile.naiParams;
  if (request.connection.type !== 'nai' || !params || !NAI_MODEL_IDS.includes(params.model)) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: '仅支持清单中的 NAI V4.5 / V5 模型' });
  const precise = preciseReferences(request);
  const base = request.resolvedReferences?.find(ref => ref.role === 'base');
  const mask = request.resolvedReferences?.find(ref => ref.role === 'mask');
  const model = resolveEffectiveNaiModel(request.profile, request.resolvedReferences)!;
  const v5 = model.startsWith('nai-diffusion-5-');
  const medium = model === 'nai-diffusion-5-full-medium';
  if (medium && precise.length) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'NAI V5 性能版（Medium）不支持精准参考图' });
  if (precise.length > 4) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'NAI 最多支持 4 张精准参考图，请减少参考图数量' });
  if (base && medium) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'NAI V5 性能版（Medium）不支持底图重绘/局部重绘' });
  if (mask && !base) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'NAI 局部重绘需要同时提供底图和遮罩' });
  if (mask && v5 && precise.length) throw new BackendError({ code: 'CONFIG_ERROR', userMessage: 'NAI V5 暂不支持精准参考与局部重绘同时使用，请关闭其中一项' });
  const allCaptions = params.useCharCaptions ? request.prompt.charCaptions ?? [] : [];
  const captions = allCaptions.slice(0, v5 ? 22 : 6);
  const positive = captions.length === allCaptions.length ? request.prompt.positive
    : joinPromptParts(request.prompt.positive, ...allCaptions.slice(captions.length).map(slot => slot.positive));
  const negative = medium ? NAI_V5_HEAVY_UC : request.prompt.negative;
  const seed = normalizeNaiSeed(request.seed);
  const useCoords = (request.shot ? Boolean(request.shot.useCoords) : Boolean(params.useCoords)) && captions.some(slot => slot.center);
  const centers = captions.map(slot => [useCoords && slot.center ? normalizeShotSubjectCenter(slot.center, model) : { x: 0.5, y: 0.5 }]);
  const action = mask ? 'infill' : base ? 'img2img' : 'generate';
  return { input: positive, model, action, parameters: {
    params_version: v5 ? 4 : 3, width: request.dimensions.width, height: request.dimensions.height,
    seed, extra_noise_seed: seed, n_samples: 1, steps: medium ? 14 : params.steps, scale: params.scale,
    sampler: medium ? 'k_euler_ancestral' : params.sampler, cfg_rescale: medium ? 0 : params.cfgRescale,
    noise_schedule: params.noiseSchedule, ...(v5 ? { straight_alpha: true } : {}),
    ...(!v5 && params.varietyBoost === true ? {
      skip_cfg_above_sigma: 58 * Math.sqrt((request.dimensions.width * request.dimensions.height) / (832 * 1216)),
    } : {}),
    legacy: false, legacy_v3_extend: false, dynamic_thresholding: Boolean(params.decrisper),
    deliberate_euler_ancestral_bug: false, prefer_brownian: true,
    sm: false, sm_dyn: false, add_original_image: true, controlnet_strength: 1,
    negative_prompt: negative, ucPreset: medium ? 2 : 0, qualityToggle: false,
    ...(useCoords ? { use_coords: true } : {}),
    v4_prompt: { caption: { base_caption: positive, char_captions: captions.map((slot, i) => ({ char_caption: slot.positive, centers: centers[i]! })) }, use_coords: useCoords, use_order: true },
    v4_negative_prompt: { caption: { base_caption: negative, char_captions: captions.map((slot, i) => ({ char_caption: medium ? '' : slot.negative, centers: centers[i]! })) }, legacy_uc: !v5 && Boolean(params.legacyUc) },
    ...(precise.length ? {
      director_reference_images: precise.map(ref => ref.base64),
      director_reference_descriptions: precise.map(({ role }) => {
        const base_caption = role === 'identity' ? 'character' : role === 'outfit' ? (v5 ? 'costume' : 'character&style') : 'style';
        return { caption: { base_caption, char_captions: [] }, legacy_uc: false };
      }),
      director_reference_strength_values: precise.map(ref => clamp(ref.strength ?? 0.8)),
      director_reference_secondary_strength_values: precise.map(ref => v5 ? 0 : clamp(Number((1 - (ref.fidelity ?? 0.6)).toFixed(4)))),
      director_reference_information_extracted: precise.map(() => 1),
    } : {}),
    ...(base ? {
      image: base.base64, strength: clamp(request.shot?.editStrength ?? 0.55, 0.01, 0.99),
      noise: clamp(request.shot?.editNoise ?? 0.05, 0, 0.99),
      ...(mask ? { mask: mask.base64 } : {}),
    } : {}),
  } };
}

export function createRequestScope(parent: AbortSignal | undefined, timeoutMs = 120_000) {
  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort(parent?.reason);
  if (parent?.aborted) abort();
  else parent?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs > 0 ? timeoutMs : 120_000);
  return { signal: controller.signal, isTimedOut: () => timedOut, dispose: () => { clearTimeout(timer); parent?.removeEventListener('abort', abort); } };
}

function extractUpstreamErrorMessage(rawDetail: string): string {
  const trimmed = rawDetail.trim();
  if (!trimmed || !trimmed.startsWith('{')) return '';
  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const detail = parsed.detail && typeof parsed.detail === 'object' ? (parsed.detail as Record<string, unknown>) : undefined;
    const err = parsed.error && typeof parsed.error === 'object' ? (parsed.error as Record<string, unknown>) : undefined;
    const msg = detail?.message ?? parsed.message ?? err?.message ?? (typeof parsed.detail === 'string' ? parsed.detail : undefined);
    return typeof msg === 'string' && msg.trim() ? sanitizeSecrets(msg.trim()).slice(0, 180) : '';
  } catch {
    return '';
  }
}

export async function checkedFetch(url: string, init: RequestInit): Promise<Response> {
  init.signal?.throwIfAborted();
  let response: Response;
  try { response = await fetch(url, init); } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new BackendError({ code: 'CORS', userMessage: '连接失败：请检查地址、网络与 CORS；直连服务需启用 CORS 或使用反向代理 / ST 代理', rawDetail: String(error), cause: error });
  }
  init.signal?.throwIfAborted();
  if (!response.ok) {
    const code = response.status === 429 ? 'RATE_LIMIT' : [401, 403].includes(response.status) ? 'AUTH' : 'HTTP_ERROR';
    let rawDetail: string;
    try {
      rawDetail = await response.text();
    } catch (error) {
      if (init.signal?.aborted || (error instanceof Error && error.name === 'AbortError')) throw error;
      throw new BackendError({ code, httpStatus: response.status, userMessage: '服务返回 HTTP ' + response.status,
        rawDetail: String(error), cause: error });
    }
    const retry = response.headers.get('Retry-After');
    const retryAfterSec = retry === null ? undefined : /^\d+(?:\.\d+)?$/.test(retry) ? Number(retry) : Math.max(0, Math.ceil((Date.parse(retry) - Date.now()) / 1000));
    const upstreamMsg = extractUpstreamErrorMessage(rawDetail);
    throw new BackendError({ code, httpStatus: response.status, retryAfterSec: Number.isFinite(retryAfterSec) ? retryAfterSec : undefined,
      userMessage: response.status === 429 ? `请求过于频繁${upstreamMsg ? `（${upstreamMsg}）` : ''}${retryAfterSec !== undefined ? `，请等待 ${retryAfterSec} 秒后手动重试` : '，请稍后手动重试'}` : [401, 403].includes(response.status) ? '鉴权失败，请检查 API Key 与访问权限' : `服务返回 HTTP ${response.status}${upstreamMsg ? `：${upstreamMsg}` : ''}`, rawDetail });
  }
  return response;
}

export function normalizeRequestError(error: unknown, scope: ReturnType<typeof createRequestScope>): BackendError {
  if (scope.signal.aborted) return new BackendError({ code: scope.isTimedOut() ? 'TIMEOUT' : 'CANCELLED', userMessage: scope.isTimedOut() ? '请求超时，未自动重试' : '任务已取消', cause: error });
  return error instanceof BackendError ? error : new BackendError({ code: 'INVALID_RESPONSE', userMessage: '服务响应处理失败', rawDetail: String(error), cause: error });
}

export async function generateNaiImage(request: GenerateImageRequest): Promise<GenerateImageResult> {
  const payload = buildNaiPayload(request);
  const endpoint = resolveNaiEndpoint(request.connection as NaiConnection);
  const scope = createRequestScope(request.signal, request.connection.timeoutMs);
  try {
    const images = payload.parameters.director_reference_images;
    if (images) {
      for (const [index, ref] of preciseReferences(request).entries()) {
        scope.signal.throwIfAborted();
        images[index] = await normalizeNaiReferenceBase64(ref);
      }
    }
    scope.signal.throwIfAborted();
    request.onPayloadReady?.(payload, endpoint);
    const response = await checkedFetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${request.secret}` }, body: JSON.stringify(payload), signal: scope.signal });
    const image = await unpackNaiResponse(await response.arrayBuffer(), { signal: scope.signal, fetcher: checkedFetch });
    scope.signal.throwIfAborted();
    return { ...image, responseFormat: image.format, seed: payload.parameters.seed, ...request.dimensions, payloadSent: payload, endpoint };
  } catch (error) { throw normalizeRequestError(error, scope); } finally { scope.dispose(); }
}
