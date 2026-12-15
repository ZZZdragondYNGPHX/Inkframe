import type { MinimaxTtsConnection, SpeechEmotion } from '../../core/types';
import { sanitizeSecrets } from '../../state/secrets';
import { BackendError } from '../types';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveMinimaxEndpoint(conn: MinimaxTtsConnection): string {
  const url = ttsEndpoint(conn, '/v1/t2a_v2');
  if (conn.groupId?.trim()) url.searchParams.set('GroupId', conn.groupId.trim());
  return url.href;
}

const emotions: Partial<Record<SpeechEmotion, string>> = {
  neutral: 'calm', happy: 'happy', sad: 'sad', angry: 'angry', fear: 'fearful', excited: 'surprised', whisper: 'whisper',
};

export function buildMinimaxPayload(req: SynthesizeSpeechRequest) {
  const params = req.profile.minimaxParams;
  const { voiceId, speed, pitch, volume } = voiceOptions(req);
  const emotion = req.emotion && emotions[req.emotion];
  return {
    model: params?.model.trim() || 'speech-2.8-hd', text: req.text, stream: false, output_format: 'hex',
    voice_setting: { voice_id: voiceId, speed, vol: volume, pitch: Math.round(pitch), ...(emotion ? { emotion } : {}) },
    audio_setting: { sample_rate: params?.sampleRate ?? 32000, bitrate: params?.bitrate ?? 128000,
      format: req.profile.format === 'ogg' ? 'opus' as const : req.profile.format, channel: 1 },
    ...(params?.languageBoost ? { language_boost: params.languageBoost } : {}),
  };
}

function decodeAudio(audio: unknown): Uint8Array {
  if (typeof audio === 'string' && audio.trim()) {
    const raw = audio.trim();
    if (raw.length % 2 === 0 && /^[0-9a-f]+$/i.test(raw)) {
      const bytes = new Uint8Array(raw.length / 2);
      for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(raw.slice(2 * i, 2 * i + 2), 16);
      return bytes;
    }
    try { return Uint8Array.from(atob(raw), char => char.charCodeAt(0)); }
    catch { /* Do not echo the response into diagnostics. */ }
  }
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: 'MiniMax 缺少有效的十六进制或 Base64 音频' });
}

async function readMinimax(response: Response) {
  const result = await response.json();
  const status = result?.base_resp?.status_code;
  if (status !== undefined && status !== 0) {
    const message = String(result.base_resp.status_msg ?? '').slice(0, 180);
    throw new BackendError({
      code: status === 1004 ? 'AUTH' : [1002, 1039].includes(status) ? 'RATE_LIMIT' : 'INVALID_RESPONSE',
      userMessage: 'MiniMax 合成失败（' + status + '）' + sanitizeSecrets(message),
    });
  }
  const duration = result?.extra_info?.audio_length;
  return { bytes: decodeAudio(result?.data?.audio), durationMs: Number.isFinite(duration) && duration >= 0 ? duration : undefined };
}

export async function synthesizeMinimaxTts(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'minimax') configError('需要 MiniMax 连接');
  if (!req.secret.trim()) configError('请填写 MiniMax 密钥');
  const payload = buildMinimaxPayload(req);
  return requestSpeech(req, resolveMinimaxEndpoint(req.connection), payload, payload.audio_setting.format, {}, readMinimax);
}
