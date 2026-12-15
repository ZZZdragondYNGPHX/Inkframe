import type { GptSovitsConnection } from '../../core/types';
import { assertNoInlineAudio } from '../../st/files';
import { configError, requestSpeech, ttsEndpoint, voiceOptions, type SynthesizeSpeechRequest } from './types';

export function resolveGptSovitsEndpoint(conn: GptSovitsConnection): string {
  return ttsEndpoint(conn, '/tts').href;
}

export function buildGptSovitsPayload(req: SynthesizeSpeechRequest) {
  const params = req.profile.gptsovitsParams;
  const character = req.characterVoice;
  const { override, speed } = voiceOptions(req);
  const ref = override?.refAudioPath?.trim() ? override : character?.refAudioPath?.trim() ? character : params;
  const path = ref?.refAudioPath?.trim();
  if (!path) configError('请配置 GPT-SoVITS 参考音频路径');
  assertNoInlineAudio(path);
  return {
    text: req.text, text_lang: params?.textLang || 'zh', ref_audio_path: path,
    prompt_lang: ref?.promptLang || character?.promptLang || params?.promptLang || 'zh',
    prompt_text: ref?.promptText ?? character?.promptText ?? params?.promptText ?? '',
    top_k: params?.topK ?? 5, top_p: params?.topP ?? 1, temperature: params?.temperature ?? 1,
    text_split_method: params?.textSplitMethod || 'cut5', speed_factor: speed,
    media_type: req.profile.format === 'ogg' ? 'ogg' as const : 'wav' as const, streaming_mode: false,
  };
}

export async function synthesizeGptSovits(req: SynthesizeSpeechRequest) {
  if (req.connection.type !== 'gptsovits') configError('需要 GPT-SoVITS 连接');
  const payload = buildGptSovitsPayload(req);
  return requestSpeech(req, resolveGptSovitsEndpoint(req.connection), payload, payload.media_type);
}
