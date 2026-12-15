import type { AudioCandidate, AudioFormat, CharacterVoiceConfig, ExpressiveTextDialect, SpeechEmotion, TtsConnection, TtsProfile } from '../../core/types';
import { containsInlineAudio } from '../../st/files';
import { containsSecretText, sanitizeSecrets } from '../../state/secrets';
import { checkedFetch, createRequestScope, normalizeRequestError } from '../nai';
import { BackendError } from '../types';

export interface SynthesizeSpeechRequest {
  profile: TtsProfile;
  connection: TtsConnection;
  secret: string;
  text: string;
  expressiveText?: string;
  expressiveDialect?: ExpressiveTextDialect;
  voiceId?: string;
  emotion?: SpeechEmotion;
  direction?: string;
  speed?: number;
  pitch?: number;
  volume?: number;
  characterVoice?: CharacterVoiceConfig;
  signal: AbortSignal;
  onPayloadReady?: (payload: unknown, endpoint: string) => void;
}
export interface SynthesizeSpeechResult {
  bytes: Uint8Array;
  mimeType: AudioCandidate['mimeType'];
  extension: AudioFormat;
  durationMs?: number;
  voiceId: string;
  endpoint: string;
  payloadSent: unknown;
}

export function configError(userMessage: string): never {
  throw new BackendError({ code: 'CONFIG_ERROR', userMessage });
}

export function ttsEndpoint(connection: Pick<TtsConnection, 'endpoint' | 'autoAppendPath'>, suffix: string): URL {
  let url: URL;
  try { url = new URL(connection.endpoint); }
  catch { return configError('TTS 地址必须为 HTTP(S) URL'); }
  if (!['http:', 'https:'].includes(url.protocol)) configError('TTS 地址必须为 HTTP(S) URL');
  if (url.username || url.password || containsSecretText(connection.endpoint) ||
    [...url.searchParams.keys()].some(key => containsSecretText('?' + key + '='))) {
    configError('TTS 地址不得包含密钥或凭据');
  }
  if (connection.autoAppendPath && suffix) {
    const path = url.pathname.replace(/\/+$/, '');
    const tail = suffix.replace(/^\/v1\//, '/');
    url.pathname = path.endsWith(tail) ? path : path + (path.endsWith('/v1') ? tail : suffix);
  }
  return url;
}

const mimeTypes: Record<AudioFormat, AudioCandidate['mimeType']> = {
  mp3: 'audio/mpeg', ogg: 'audio/ogg', opus: 'audio/opus', wav: 'audio/wav',
};

export function detectAudioFormat(bytes: Uint8Array, contentType: string | null | undefined, fallbackFormat: AudioFormat) {
  const mime = contentType?.toLowerCase().split(';')[0]?.trim() ?? '';
  const header = String.fromCharCode(...bytes.subarray(0, 128));
  if (!bytes.length || /json|^text\//.test(mime) || /^\s*[{[<]/.test(header.replace(/^\xef\xbb\xbf/, ''))) {
    throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '语音服务未返回有效音频' });
  }
  let extension = fallbackFormat;
  if (header.startsWith('ID3') || (bytes[0] === 0xff && (bytes[1]! & 0xe0) === 0xe0)) extension = 'mp3';
  else if (header.startsWith('RIFF') && header.slice(8, 12) === 'WAVE') extension = 'wav';
  else if (header.startsWith('OggS')) extension = header.includes('OpusHead') || mime === 'audio/opus' ? 'opus' : 'ogg';
  else if (header.startsWith('OpusHead') || mime === 'audio/opus') extension = 'opus';
  else if (['audio/wav', 'audio/wave', 'audio/x-wav'].includes(mime)) extension = 'wav';
  else if (['audio/ogg', 'application/ogg'].includes(mime)) extension = 'ogg';
  else if (['audio/mpeg', 'audio/mp3'].includes(mime)) extension = 'mp3';
  return { extension, mimeType: mimeTypes[extension] };
}

export function voiceOptions(req: SynthesizeSpeechRequest) {
  const character = req.characterVoice;
  const override = character?.emotionRefs?.[req.emotion ?? 'neutral'];
  return {
    voiceId: req.voiceId || override?.voiceId || character?.voiceId || req.profile.defaultVoiceId,
    speed: req.speed ?? character?.speed ?? req.profile.speed,
    pitch: req.pitch ?? character?.pitch ?? req.profile.pitch ?? 0,
    volume: req.volume ?? req.profile.volume ?? 1,
    style: override?.styleHint || character?.styleHint,
    override,
  };
}

type AudioResponse = { bytes: Uint8Array; durationMs?: number; contentType?: string | null };
async function readAudio(response: Response): Promise<AudioResponse> {
  const duration = Number(response.headers.get('X-Audio-Duration-Ms'));
  const rounded = Math.round(duration);
  return {
    bytes: new Uint8Array(await response.arrayBuffer()), contentType: response.headers.get('Content-Type'),
    durationMs: Number.isFinite(duration) && rounded > 0 ? rounded : undefined,
  };
}

export async function requestSpeech(req: SynthesizeSpeechRequest, endpoint: string, payload: object,
  format: AudioFormat, headers: Record<string, string> = {}, read = readAudio,
  recover?: (error: unknown, signal: AbortSignal, authorization?: string) => Promise<Response>): Promise<SynthesizeSpeechResult> {
  if (req.profile.backendType !== req.connection.type || (req.profile.connectionId && req.profile.connectionId !== req.connection.id)) {
    configError('语音方案与连接不匹配');
  }
  if (!req.text.trim()) configError('合成文本不能为空');
  const scope = createRequestScope(req.signal, req.connection.timeoutMs);
  try {
    scope.signal.throwIfAborted();
    const { voiceId } = voiceOptions(req);
    const body = JSON.stringify(payload);
    const payloadSent = sanitizeSecrets(JSON.parse(body, (_, value) =>
      typeof value === 'string' && containsInlineAudio(value) ? '[audio]' : value));
    req.onPayloadReady?.(payloadSent, endpoint);
    const secret = req.secret.trim();
    const authorization = secret ? 'Bearer ' + secret : undefined;
    let response;
    try {
      response = await checkedFetch(endpoint, {
        method: 'POST', body, signal: scope.signal,
        headers: { 'Content-Type': 'application/json', ...headers, ...(authorization ? { Authorization: authorization } : {}) },
      });
    } catch (error) {
      if (!recover) throw error;
      response = await recover(error, scope.signal, authorization);
    }
    try {
      const { bytes, contentType, durationMs } = await read(response);
      scope.signal.throwIfAborted();
      return { bytes, ...detectAudioFormat(bytes, contentType, format), durationMs, voiceId, endpoint, payloadSent };
    } catch (error) {
      if (scope.signal.aborted || (error instanceof Error && error.name === 'AbortError')) throw error;
      const httpStatus = response.status;
      if (error instanceof BackendError) {
        if (error.httpStatus !== undefined) throw error;
        const { code, userMessage, message, retryAfterSec, rawDetail, cause } = error;
        throw new BackendError({ code, userMessage, message, retryAfterSec, rawDetail, cause, httpStatus });
      }
      throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: '服务响应处理失败',
        rawDetail: String(error), httpStatus, cause: error });
    }
  } catch (error) { throw normalizeRequestError(error, scope); }
  finally { scope.dispose(); }
}
