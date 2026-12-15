import type { OpenAiTtsConnection } from '../../core/types';
import { assertNoInlineAudio } from '../../st/files';
import { parseOpenAiExtraBody } from '../openai';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveOpenAiTtsEndpoint(conn: OpenAiTtsConnection): string {
  return ttsEndpoint(conn, '/v1/audio/speech').href;
}

export function buildOpenAiTtsPayload(req: SynthesizeSpeechRequest) {
  const params = req.profile.openaiTtsParams;
  const model = params?.model.trim() || 'gpt-4o-mini-tts';
  const { voiceId, speed, style } = voiceOptions(req);
  const extra = parseOpenAiExtraBody(params?.extraBodyJson);
  assertNoInlineAudio(extra);
  for (const key of ['model', 'input', 'voice', 'response_format', 'speed', 'instructions', 'stream', 'stream_format']) delete extra[key];
  const instructions = model.includes('gpt-4o-mini-tts') || params?.instructions?.trim()
    ? [params?.instructions, style, req.direction, req.emotion && req.emotion !== 'neutral' ? req.emotion : '']
      .map(part => part?.trim()).filter(Boolean).join('\n') : '';
  return { ...extra, model, input: req.text, voice: voiceId, response_format: req.profile.format === 'ogg' ? 'opus' : req.profile.format,
    speed, ...(instructions ? { instructions } : {}) };
}

export async function synthesizeOpenAiTts(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'openai_tts') configError('需要 OpenAI TTS 连接');
  const payload = buildOpenAiTtsPayload(req);
  return requestSpeech(req, resolveOpenAiTtsEndpoint(req.connection), payload, payload.response_format);
}
