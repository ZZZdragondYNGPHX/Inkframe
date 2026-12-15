import { ttsQueues } from '../queue';
import { synthesizeFishAudio } from './fishAudio';
import { synthesizeGptSovits } from './gptsovits';
import { synthesizeMimoTts } from './mimoTts';
import { synthesizeMinimaxTts } from './minimax';
import { synthesizeOpenAiTts } from './openaiTts';
import type { SynthesizeSpeechRequest, SynthesizeSpeechResult } from './types';

export type { SynthesizeSpeechRequest, SynthesizeSpeechResult } from './types';

const adapters = {
  openai_tts: synthesizeOpenAiTts, fish_audio: synthesizeFishAudio, mimo_tts: synthesizeMimoTts,
  minimax: synthesizeMinimaxTts, gptsovits: synthesizeGptSovits,
};

export function synthesizeSpeech(req: SynthesizeSpeechRequest): Promise<SynthesizeSpeechResult> {
  // Keep the verified endpoint paired with its secret while the request waits in the queue.
  const snapshot = { ...req, connection: { ...req.connection } };
  const type = snapshot.connection.type;
  return ttsQueues[type].enqueue(signal => adapters[type]({ ...snapshot, signal }), { signal: req.signal }).promise;
}

type TestOptions = Omit<SynthesizeSpeechRequest, 'text' | 'signal'> & { text?: string; signal?: AbortSignal };
export async function testTtsConnection(options: TestOptions) {
  const start = performance.now();
  const result = await synthesizeSpeech({ ...options, text: options.text?.trim() || '你好，语音测试。', signal: options.signal ?? new AbortController().signal });
  return { ...result, elapsedMs: Math.round(performance.now() - start) };
}
