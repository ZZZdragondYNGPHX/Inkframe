import type { OpenAiTtsConnection } from '../../core/types';
import { assertNoInlineAudio } from '../../st/files';
import { checkedFetch } from '../nai';
import { BackendError } from '../types';
import { parseOpenAiExtraBody } from '../openai';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveOpenAiTtsEndpoint(conn: OpenAiTtsConnection): string {
  return ttsEndpoint(conn, '/v1/audio/speech').href;
}

function isLatentAudioEndpoint(endpoint: string): boolean {
  try {
    const { hostname } = new URL(endpoint);
    return hostname === 'audio.latent.moe' || hostname.endsWith('.latent.moe');
  } catch { return false; }
}

export function buildOpenAiTtsPayload(req: SynthesizeSpeechRequest) {
  const params = req.profile.openaiTtsParams;
  const model = params?.model.trim() || 'gpt-4o-mini-tts';
  const { voiceId, speed, style } = voiceOptions(req);
  const extra = parseOpenAiExtraBody(params?.extraBodyJson);
  assertNoInlineAudio(extra);
  for (const key of ['model', 'input', 'voice', 'response_format', 'speed', 'instructions', 'stream', 'stream_format']) delete extra[key];
  const instructions = model.includes('gpt-4o-mini-tts') || model.toLowerCase().includes('latent')
    || isLatentAudioEndpoint(req.connection.endpoint) || Boolean(params?.instructions?.trim())
    ? [params?.instructions, style, req.direction, req.emotion && req.emotion !== 'neutral' ? req.emotion : '']
      .map(part => part?.trim()).filter(Boolean).join('\n') : '';
  return { ...extra, model, input: req.text, voice: voiceId, response_format: req.profile.format === 'ogg' ? 'opus' : req.profile.format,
    speed, ...(instructions ? { instructions } : {}) };
}

function recoveryJobId(error: unknown): string {
  if (!(error instanceof BackendError) || error.httpStatus !== 504 || !error.rawDetail) throw error;
  let parsed;
  try { parsed = JSON.parse(error.rawDetail); }
  catch { throw error; }
  const id = parsed?.job_id ?? parsed?.error?.job_id;
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) throw error;
  return id;
}

function waitForPoll(signal: AbortSignal, delay: number): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const abort = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', abort); resolve(); }, delay);
    signal.addEventListener('abort', abort, { once: true });
  });
}

async function pollAudio(endpoint: string, jobId: string, signal: AbortSignal, authorization?: string) {
  const target = new URL(endpoint);
  const basePath = target.pathname.replace(/\/+$/, '').replace(/(?:\/v1)?\/audio\/speech$/, '');
  target.pathname = `${basePath}/api/jobs/${encodeURIComponent(jobId)}/audio`;
  target.search = '';
  target.hash = '';
  const url = target.href;
  const headers = authorization ? { Authorization: authorization } : undefined;
  for (let delay = 2000; ; delay = delay === 2000 ? 3000 : 5000) {
    await waitForPoll(signal, delay);
    let response;
    try { response = await checkedFetch(url, { method: 'GET', headers, signal, redirect: 'error' }); }
    catch (error) {
      if (error instanceof BackendError && [404, 503, 504].includes(error.httpStatus ?? 0)) continue;
      throw error;
    }
    if (response.status === 200) return response;
    await response.body?.cancel();
    if (response.status !== 202) {
      throw new BackendError({ code: 'HTTP_ERROR', httpStatus: response.status, userMessage: `服务返回 HTTP ${response.status}` });
    }
  }
}

export async function synthesizeOpenAiTts(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'openai_tts') configError('需要 OpenAI TTS 连接');
  const payload = buildOpenAiTtsPayload(req);
  const endpoint = resolveOpenAiTtsEndpoint(req.connection);
  const isLatent = isLatentAudioEndpoint(endpoint);
  const headers: Record<string, string> = {};
  if (isLatent) headers['Idempotency-Key'] = crypto.randomUUID();
  const canRecover = isLatent || payload.model.toLowerCase().includes('latent');
  return requestSpeech(req, endpoint, payload, payload.response_format, headers, undefined,
    canRecover ? (error, signal, authorization) => pollAudio(endpoint, recoveryJobId(error), signal, authorization) : undefined);
}
