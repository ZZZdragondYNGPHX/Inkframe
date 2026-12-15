import type { FishAudioConnection, SpeechEmotion } from '../../core/types';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveFishAudioEndpoint(conn: FishAudioConnection): string {
  return ttsEndpoint(conn, '/v1/tts').href;
}

const tags: Record<SpeechEmotion, string> = {
  neutral: '', happy: '(happy)', sad: '(sad)', angry: '(angry)', fear: '(scared)', whisper: '(whispering)',
  excited: '(excited)', tender: '(soft tone)', sarcastic: '(sarcastic)',
};

export function buildFishAudioPayload(req: SynthesizeSpeechRequest) {
  const params = req.profile.fishAudioParams;
  const { voiceId, speed, volume } = voiceOptions(req);
  const tag = params?.emotionTags !== false && req.emotion ? tags[req.emotion] : '';
  const text = tag && !req.text.trimStart().toLowerCase().startsWith(tag) ? tag + ' ' + req.text : req.text;
  return {
    text, reference_id: voiceId, format: req.profile.format === 'ogg' ? 'opus' : req.profile.format,
    latency: params?.latency ?? 'normal', normalize: params?.normalize ?? true,
    // Fish uses dB, with 0 representing unity gain.
    prosody: { speed, volume: Math.max(-20, Math.min(20, 20 * Math.log10(volume))) },
  };
}

export async function synthesizeFishAudio(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'fish_audio') configError('需要 Fish Audio 连接');
  if (!req.secret.trim()) configError('请填写 Fish Audio 密钥');
  const payload = buildFishAudioPayload(req);
  return requestSpeech(req, resolveFishAudioEndpoint(req.connection), payload, payload.format,
    { model: req.profile.fishAudioParams?.model.trim() || 's1' });
}
