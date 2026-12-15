import { DEFAULT_MIMO_TTS_MODEL, MIMO_TTS_MODELS, type MimoTtsConnection, type SpeechEmotion } from '../../core/types';
import { containsInlineAudio } from '../../st/files';
import { sanitizeSecrets } from '../../state/secrets';
import { BackendError } from '../types';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveMimoTtsEndpoint(conn: MimoTtsConnection): string {
  return ttsEndpoint(conn, '/v1/chat/completions').href;
}

const emotionHints: Record<SpeechEmotion, string> = {
  neutral: '', happy: '开心轻快的语气', sad: '低落悲伤的语气', angry: '愤怒有力的语气', fear: '紧张害怕的语气',
  whisper: '轻声耳语、带气声', excited: '兴奋激动的语气', tender: '温柔柔和的语气', sarcastic: '略带讽刺调侃的语气',
};

export function buildMimoTtsPayload(req: SynthesizeSpeechRequest) {
  const params = req.profile.mimoTtsParams;
  const model = params === undefined ? DEFAULT_MIMO_TTS_MODEL : params.model;
  if (!MIMO_TTS_MODELS.includes(model)) configError('MiMo TTS 模型仅支持 ' + MIMO_TTS_MODELS.join('、'));
  const { voiceId, style, speed } = voiceOptions(req);
  const format: 'wav' | 'mp3' = req.profile.format === 'wav' ? 'wav' : 'mp3';
  const design = model === 'mimo-v2.5-tts-voicedesign';
  const useExpressive = params?.emotionTags !== false;
  const expressiveText = useExpressive && (req.expressiveDialect === 'mimo_tts' || req.expressiveDialect === 'manual')
    && req.expressiveText?.trim();
  const voiceDescriptors = [design ? voiceId : '', params?.styleInstruction, style].map(part => part?.trim()).filter(Boolean);
  if (design && !voiceDescriptors.length) configError('MiMo VoiceDesign 模型需要填写音色描述（默认音色栏或风格描述）');
  const speedHint = speed === 1 ? '' : (speed > 1 ? '语速稍快（约 ' : '语速稍慢（约 ') + speed + ' 倍）';
  const hints = [...voiceDescriptors, useExpressive ? req.direction?.trim() : '',
    useExpressive && req.emotion ? emotionHints[req.emotion] : '', speedHint];
  const userInstruction = [...new Set(hints.filter(Boolean))].join('；');
  const messages = [];
  if (userInstruction) messages.push({ role: 'user', content: userInstruction });
  messages.push({ role: 'assistant', content: expressiveText || req.text });
  const audio = design ? { format } : { format, voice: voiceId || 'mimo_default' };
  return { model, messages, audio, stream: false };
}

async function readMimoTts(response: Response) {
  const result = await response.json();
  const data = result?.choices?.[0]?.message?.audio?.data;
  if (typeof data === 'string') {
    const raw = data.replace(/\s+/g, '').replace(/^data:audio\/[^;,]+;base64,/i, '');
    let decoded = '';
    try { decoded = atob(raw); }
    catch { /* Fall through without exposing audio in diagnostics. */ }
    if (decoded.length) return { bytes: Uint8Array.from(decoded, char => char.charCodeAt(0)) };
  }
  if (result?.error) {
    const rawMessage = String(result.error.message ?? '');
    const message = containsInlineAudio(rawMessage) ? '语音服务返回异常音频' : sanitizeSecrets(rawMessage).slice(0, 180);
    throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: 'MiMo TTS 合成失败：' + message });
  }
  throw new BackendError({ code: 'INVALID_RESPONSE', userMessage: 'MiMo TTS 缺少有效的 Base64 音频' });
}

export async function synthesizeMimoTts(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'mimo_tts') configError('需要 MiMo TTS 连接');
  if (!req.secret.trim()) configError('请填写 MiMo API 密钥');
  const payload = buildMimoTtsPayload(req);
  return requestSpeech(req, resolveMimoTtsEndpoint(req.connection), payload, payload.audio.format, {}, readMimoTts);
}
