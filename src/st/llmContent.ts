import { isRecord } from '../core/promptProtocol';

export function assembleLlmContent({ text, reasoning }: { text: string; reasoning: string }): string {
  return reasoning ? `<think>${reasoning}</think>\n${text}` : text;
}

// Decode the same channels for both provider responses and HTTP error bodies.
export function readLlmBlocks(entries: unknown[], gemini: boolean, invalid?: () => never) {
  let text = '', reasoning = '';
  for (const part of entries) {
    if (!isRecord(part)) { invalid?.(); continue; }
    const thought = gemini ? part.thought : part.type === 'thinking';
    if (!gemini && !thought && part.type !== 'text') continue;
    const content = !gemini && thought ? part.thinking : part.text;
    if (content == null) continue;
    if (typeof content !== 'string') { invalid?.(); continue; }
    if (thought) reasoning += content;
    else text += content;
  }
  return { text, reasoning };
}

export function llmResponseForLog(raw: string, assembled?: string): string {
  if (assembled !== undefined && /^[ \t]*data:(?!image\/)/im.test(raw)) return assembled;
  if (!/^\s*\{/.test(raw)) return raw;
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return raw; }
  if (!isRecord(body)) return raw;
  // Provider wrappers may include several representations of the same response.
  // For errors keep single-block JSON intact, including usage and finish reasons.
  function blocks(entries: unknown, gemini = false) {
    if (!Array.isArray(entries)) return;
    if (assembled !== undefined) return assembled;
    if (entries.length > 1) return assembleLlmContent(readLlmBlocks(entries, gemini));
  }
  const native = blocks(body.content) ?? (isRecord(body.responseContent) ? blocks(body.responseContent.parts, true) : undefined);
  if (native !== undefined) return native;
  if (Array.isArray(body.candidates)) {
    for (const candidate of body.candidates) {
      const content = blocks(candidate?.content?.parts, true);
      if (content !== undefined) return content;
    }
  }
  if (Array.isArray(body.choices)) {
    for (const choice of body.choices) {
      const content = blocks(choice?.message?.content);
      if (content !== undefined) return content;
    }
  }
  return (isRecord(body.message) ? blocks(body.message.content) : undefined) ?? raw;
}
