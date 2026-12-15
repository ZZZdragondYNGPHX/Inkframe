import { DEFAULT_FISH_AUDIO_MODEL, FISH_AUDIO_MODELS, type FishAudioConnection, type SpeechEmotion } from '../../core/types';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveFishAudioEndpoint(conn: FishAudioConnection): string {
  return ttsEndpoint(conn, '/v1/tts').href;
}

const tags: Record<SpeechEmotion, string> = {
  neutral: '', happy: '[happy]', sad: '[sad]', angry: '[angry]', fear: '[scared]', whisper: '[whisper]',
  excited: '[excited]', tender: '[soft tone]', sarcastic: '[sarcastic]',
};

function fishAudioText(req: SynthesizeSpeechRequest): string {
  if (req.profile.fishAudioParams?.emotionTags === false) return req.text;
  const expressiveText = (!req.expressiveDialect || req.expressiveDialect === 'fish_audio' || req.expressiveDialect === 'manual')
    && req.expressiveText?.trim();
  if (expressiveText) return expressiveText;
  const tag = tags[req.emotion ?? 'neutral'];
  return tag && !req.text.trimStart().startsWith('[') ? `${tag} ${req.text}` : req.text;
}

function buildFishAudioRequest(req: SynthesizeSpeechRequest) {
  const params = req.profile.fishAudioParams;
  const model = params === undefined ? DEFAULT_FISH_AUDIO_MODEL : params.model;
  if (!FISH_AUDIO_MODELS.includes(model)) configError('Fish Audio 模型仅支持 ' + FISH_AUDIO_MODELS.join('、'));
  const { voiceId, speed, volume } = voiceOptions(req);
  const payload = {
    text: fishAudioText(req), reference_id: voiceId, format: req.profile.format === 'ogg' ? 'opus' : req.profile.format,
    latency: params?.latency ?? 'normal', normalize: params?.normalize ?? true,
    // Fish uses dB, with 0 representing unity gain.
    prosody: { speed, volume: Math.max(-20, Math.min(20, 20 * Math.log10(volume))) },
  };
  return { model, payload };
}

export function buildFishAudioPayload(req: SynthesizeSpeechRequest) {
  return buildFishAudioRequest(req).payload;
}

export async function synthesizeFishAudio(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'fish_audio') configError('需要 Fish Audio 连接');
  if (!req.secret.trim()) configError('请填写 Fish Audio 密钥');
  const { model, payload } = buildFishAudioRequest(req);
  return requestSpeech(req, resolveFishAudioEndpoint(req.connection), payload, payload.format, { model });
}
