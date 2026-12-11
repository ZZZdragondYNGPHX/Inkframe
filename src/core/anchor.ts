import type { TextAnchor } from './types';

export type AnchorResolution =
  | { status: 'exact' | 'context'; start: number; end: number; paragraphIndex: number }
  | { status: 'orphaned' };

function occurrences(text: string, quote: string): number[] {
  if (!quote) return [];
  const found: number[] = [];
  for (let at = text.indexOf(quote); at >= 0; at = text.indexOf(quote, at + 1)) found.push(at);
  return found;
}

function paragraphAt(text: string, offset: number): number {
  return (text.slice(0, offset).match(/\n[\t ]*\n/g) ?? []).length;
}

export function createAnchor(text: string, start: number, end: number): TextAnchor {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > text.length) {
    throw new Error('选句范围无效');
  }
  const exact = text.slice(start, end);
  return { exact, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32),
    occurrenceIndex: occurrences(text, exact).indexOf(start), paragraphIndex: paragraphAt(text, start) };
}

export function resolveAnchor(text: string, anchor: TextAnchor): AnchorResolution {
  const positions = occurrences(text, anchor.exact);
  const resolved = (status: 'exact' | 'context', start: number, end: number): AnchorResolution =>
    ({ status, start, end, paragraphIndex: paragraphAt(text, start) });
  const fullScore = anchor.prefix.length + anchor.suffix.length;
  let partialExact: { start: number; score: number } | undefined;
  if (positions.length) {
    const scored = positions.map(start => ({ start, score:
      (anchor.prefix && text.slice(0, start).endsWith(anchor.prefix) ? anchor.prefix.length : 0) +
      (anchor.suffix && text.slice(start + anchor.exact.length).startsWith(anchor.suffix) ? anchor.suffix.length : 0) }));
    const best = Math.max(...scored.map(item => item.score));
    const candidates = scored.filter(item => item.score === best);
    const selected = candidates.length === 1 ? candidates[0] : candidates.find(item => item.start === positions[anchor.occurrenceIndex]);
    if (selected && (best === fullScore || (!anchor.prefix && !anchor.suffix))) {
      return resolved('exact', selected.start, selected.start + anchor.exact.length);
    }
    if (selected && best > 0) partialExact = selected;
  }
  // Only a unique pair of surviving boundaries may recover an edited quotation.
  // Check full context pair before accepting a partial exact match so an edited duplicate
  // sentence cannot jump onto another paragraph sharing only one side of context.
  if (anchor.prefix && anchor.suffix) {
    const pairs: Array<[number, number]> = [];
    const endings = occurrences(text, anchor.suffix);
    for (const before of occurrences(text, anchor.prefix)) {
      const start = before + anchor.prefix.length;
      for (const end of endings) {
        if (end > start) pairs.push([start, end]);
        if (pairs.length > 1) return { status: 'orphaned' };
      }
    }
    if (pairs.length === 1) return resolved('context', pairs[0]![0], pairs[0]![1]);
  }
  if (partialExact) return resolved('exact', partialExact.start, partialExact.start + anchor.exact.length);
  return { status: 'orphaned' };
}
