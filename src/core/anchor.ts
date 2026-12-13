import type { CharacterCard, SemanticUnit, TextAnchor } from './types';

export interface AnchorOptions { characters?: CharacterCard[] }
export interface DriftedUnit extends SemanticUnit {
  reason: 'missing' | 'changed' | 'negated';
  score: number;
}
export interface SemanticRetention {
  semanticStatus: 'intact' | 'preserved' | 'drifted';
  retentionScore: number;
  driftedUnits: DriftedUnit[];
  driftDismissed: boolean;
}
export type AnchorResolution =
  | ({ status: 'exact' | 'context' | 'fuzzy'; start: number; end: number; paragraphIndex: number; endParagraphIndex: number;
    matchedText: string; confidence: number } & SemanticRetention)
  | { status: 'orphaned' };

function occurrences(text: string, quote: string): number[] {
  if (!quote) return [];
  const found: number[] = [];
  for (let at = text.indexOf(quote); at >= 0; at = text.indexOf(quote, at + 1)) found.push(at);
  return found;
}
const PARAGRAPH_BREAK_RE = /\r?\n[\t ]*\r?\n/g;
function paragraphAt(text: string, offset: number): number {
  return (text.slice(0, offset).match(PARAGRAPH_BREAK_RE) ?? []).length;
}
export function createAnchor(text: string, start: number, end: number): TextAnchor {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > text.length) throw new Error('选句范围无效');
  const exact = text.slice(start, end);
  return { exact, prefix: text.slice(Math.max(0, start - 32), start), suffix: text.slice(end, end + 32),
    occurrenceIndex: occurrences(text, exact).indexOf(start), paragraphIndex: paragraphAt(text, start) };
}

const normalized = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function lcsLength(a: string, b: string): number {
  const row = new Uint32Array(b.length + 1);
  for (const char of a) {
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const previous = row[j]!;
      row[j] = char === b[j - 1] ? diagonal + 1 : Math.max(row[j]!, row[j - 1]!);
      diagonal = previous;
    }
  }
  return row[b.length]!;
}
function dice(a: string, b: string): number {
  if (a === b) return a ? 1 : 0;
  if (a.length < 2 || b.length < 2) return 0;
  const counts = new Map<string, number>();
  for (let i = 1; i < a.length; i++) { const pair = a.slice(i - 1, i + 1); counts.set(pair, (counts.get(pair) ?? 0) + 1); }
  let common = 0;
  for (let i = 1; i < b.length; i++) {
    const pair = b.slice(i - 1, i + 1), remaining = counts.get(pair) ?? 0;
    if (remaining > 0) { common++; counts.set(pair, remaining - 1); }
  }
  return 2 * common / (a.length + b.length - 2);
}
function similarity(a: string, b: string): number {
  a = normalized(a); b = normalized(b);
  if (!a || !b) return 0;
  return (dice(a, b) + 2 * lcsLength(a, b) / (a.length + b.length)) / 2;
}
function trackingSimilarity(a: string, b: string): number {
  a = normalized(a); b = normalized(b);
  if (!a || !b) return 0;
  const overlap = dice(a, b), common = lcsLength(a, b);
  const lexical = (overlap + 2 * common / (a.length + b.length)) / 2;
  // An inserted modifier may destroy adjacent bigrams in very short sentences.
  // Complete ordered source coverage still provides strong positional evidence.
  return a.length >= 3 && b.length <= a.length * 2.5 && common / a.length >= 0.9
    ? Math.max(lexical, 0.75 + overlap * 0.15) : lexical;
}
const nonNegations = /不得不|不禁|不由|不断|不停|不止|不觉|不仅|不但|不料|不愧|不凡|不错|不甘|不舍/g;
function hasNegation(text: string): boolean {
  return /没有|并未|未曾|不再|并非|不曾|绝不|毫不|毫无|拒绝|不是|没|未|不|\b(?:not|no|never|neither|without|hardly|barely)\b|n['’]t\b/i.test(text.replace(nonNegations, match => ' '.repeat(match.length)));
}
function negatedAt(text: string, start: number): boolean {
  const clause = text.slice(0, start).split(/[。！？!?；;，,\n.]/u).at(-1) ?? '';
  const englishWords = clause.match(/\S+/g) ?? [];
  return hasNegation(/[a-z]/i.test(clause) ? englishWords.slice(-3).join(' ') : clause.slice(-8));
}
function termPositions(text: string, term: string): number[] {
  const lower = text.toLowerCase(), needle = term.toLowerCase();
  return occurrences(lower, needle).filter(at => !/^[a-z0-9]/i.test(needle) ||
    (!/[\p{L}\p{N}_]/u.test(lower[at - 1] ?? '') && !/[\p{L}\p{N}_]/u.test(lower[at + needle.length] ?? '')));
}
function unitTerms(unit: SemanticUnit, options: AnchorOptions): string[] {
  const terms = [unit.text, ...(unit.aliases ?? [])].map(term => term.trim()).filter(Boolean);
  if (unit.role === 'subject') {
    for (const card of options.characters ?? []) {
      const names = [card.name, ...card.aliases].filter(Boolean);
      if (names.some(name => terms.some(term => normalized(term) === normalized(name)))) terms.push(...names);
    }
  }
  if (unit.negated) terms.push(...terms.map(term => term.replace(/^(?:没有|并未|未曾|不再|并非|不曾|绝不|毫不|毫无|拒绝|不是|没|未|不|(?:not|no|never|without)\s+)/i, '').trim()).filter(Boolean));
  return [...new Set(terms)];
}
interface UnitMatch { unit: SemanticUnit; score: number; reason?: DriftedUnit['reason'] }
function matchUnit(unit: SemanticUnit, terms: string[], text: string, polarityText: string): UnitMatch {
  let flipped = false;
  for (const term of terms) {
    for (const start of termPositions(text, term)) {
      if (negatedAt(polarityText, start) === Boolean(unit.negated)) return { unit, score: 1 };
      flipped = true;
    }
  }
  if (flipped) return { unit, score: 0, reason: 'negated' };
  // Names and one-character fragments cannot establish a partial identity match.
  if (unit.role === 'subject') return { unit, score: 0, reason: 'missing' };
  for (const term of terms) {
    const stem = term.replace(/微微|轻轻|轻声|缓缓|慢慢|静静|默默|悄悄|正在|已经|依然|仍然|十分|非常|有些|稍微/g, '');
    if (stem === term || normalized(stem).length < 2) continue;
    const hits = termPositions(text, stem);
    if (hits.some(start => negatedAt(polarityText, start) === Boolean(unit.negated))) return { unit, score: 0.85 };
    if (hits.length) return { unit, score: 0, reason: 'negated' };
  }
  let best = 0, bestFlipped = false;
  const letters = Array.from({ length: text.length }, (_, index) => normalized(text[index]!));
  const available = new Map<string, number>(), normalizedText = letters.join('');
  for (const letter of normalizedText) available.set(letter, (available.get(letter) ?? 0) + 1);
  for (const term of terms) {
    const target = normalized(term);
    if (target.length < 3) continue;
    const stem = term.replace(/^(?:微微|轻轻|轻声|缓缓|慢慢|静静|默默|悄悄|正在|已经|依然|仍然)+/g, '');
    const head = unit.role === 'action' ? stem.match(/^[a-z]+/i)?.[0].toLowerCase() ?? normalized(stem).slice(0, 2) : '';
    if (head && !normalizedText.includes(head)) continue;
    const required = new Map<string, number>(), pairs = new Map<string, number>();
    for (const letter of target) required.set(letter, (required.get(letter) ?? 0) + 1);
    let possible = 0;
    for (const [letter, count] of required) possible += Math.min(count, available.get(letter) ?? 0);
    if (possible / target.length < 0.7) continue;
    for (let i = 1; i < target.length; i++) {
      const pair = target.slice(i - 1, i + 1);
      pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
    }
    for (let start = 0; start < text.length; start++) {
      const row = new Uint32Array(target.length + 1);
      const seen = new Map<string, number>();
      let common = 0;
      let window = '';
      for (let length = 1; length <= Math.min(target.length * 2 + 2, text.length - start); length++) {
        const char = text[start + length - 1]!;
        if (/[。！？!?；;\n]/u.test(char)) break;
        const added = letters[start + length - 1]!;
        for (const letter of added) {
          if (window.length) {
            const pair = window.at(-1)! + letter, count = seen.get(pair) ?? 0;
            if (count < (pairs.get(pair) ?? 0)) common++;
            seen.set(pair, count + 1);
          }
          window += letter;
          let diagonal = 0;
          for (let i = 1; i <= target.length; i++) {
            const previous = row[i]!;
            row[i] = letter === target[i - 1] ? diagonal + 1 : Math.max(row[i]!, row[i - 1]!);
            diagonal = previous;
          }
        }
        if (window.length < Math.max(2, target.length - 2)) continue;
        if (head && !window.includes(head)) continue;
        const coverage = row[target.length]! / target.length;
        const score = (coverage + 2 * common / (target.length + window.length - 2)) / 2;
        // Shared function characters alone must not count as a surviving visual fact.
        if (coverage < 0.7 || score < 0.66) continue;
        const partial = Math.min(0.9, score);
        const flipped = (negatedAt(polarityText, start) || hasNegation(polarityText.slice(start, start + length))) !== Boolean(unit.negated);
        if (partial > best || (partial === best && bestFlipped && !flipped)) { best = partial; bestFlipped = flipped; }
      }
    }
  }
  return bestFlipped ? { unit, score: 0, reason: 'negated' } : { unit, score: best, reason: best ? 'changed' : 'missing' };
}
function prepareSemantics(anchor: TextAnchor, text: string, options: AnchorOptions) {
  const units = (anchor.semanticUnits ?? []).filter(unit => unit.weight > 0 && Number.isFinite(unit.weight) && unit.text.trim())
    .map(unit => ({ unit, terms: unitTerms(unit, options) }));
  // Known names/nouns such as 未央 or 不知火舞 are not operators on following facts.
  const names = units.filter(({ unit }) => ['subject', 'object'].includes(unit.role) && !unit.negated).flatMap(({ terms }) => terms);
  names.push(...(options.characters ?? []).flatMap(card => [card.name, ...card.aliases]));
  let polarityText = text;
  const maskedNames = new Set(names.filter(name => name.length > 1 && hasNegation(name)));
  if (maskedNames.size) {
    const mask = new Int32Array(text.length + 1), letters = text.split('');
    for (const name of maskedNames) for (const at of termPositions(text, name)) {
      mask[at] = mask[at]! + 1;
      mask[at + name.length] = mask[at + name.length]! - 1;
    }
    let covered = 0;
    for (let i = 0; i < letters.length; i++) {
      covered += mask[i]!;
      if (covered) letters[i] = ' ';
    }
    polarityText = letters.join('');
  }
  return { units, polarityText };
}
function unitMatches(prepared: ReturnType<typeof prepareSemantics>, text: string, start: number, end: number): UnitMatch[] {
  const matchedText = text.slice(start, end), polarityText = prepared.polarityText.slice(start, end);
  return prepared.units.map(({ unit, terms }) => matchUnit(unit, terms, matchedText, polarityText));
}

/** Single source for semantic assessment, shared by every positional recovery tier. */
export function evaluateSemanticRetention(anchor: TextAnchor, matchedText: string, options: AnchorOptions = {}): SemanticRetention {
  return semanticRetention(anchor, matchedText, () => unitMatches(prepareSemantics(anchor, matchedText, options), matchedText, 0, matchedText.length));
}
function semanticRetention(anchor: TextAnchor, matchedText: string, getMatches: () => UnitMatch[]): SemanticRetention {
  const driftDismissed = anchor.semanticDismissedQuote === matchedText;
  if (matchedText === anchor.exact) return { semanticStatus: 'intact', retentionScore: 1, driftedUnits: [], driftDismissed };
  const matches = getMatches();
  if (!matches.length) {
    const original = normalized(anchor.exact), updated = normalized(matchedText);
    const coverage = original ? lcsLength(original, updated) / original.length : 0;
    const flipped = hasNegation(anchor.exact) !== hasNegation(matchedText);
    // Insertions keep original visual tokens; replacements lose squared source coverage.
    const score = coverage === 1 ? Math.max(0.7, similarity(original, updated)) : similarity(original, updated) * coverage ** 2;
    const retentionScore = flipped ? 0 : score;
    const drifted = flipped || retentionScore < 0.55;
    return { semanticStatus: drifted ? 'drifted' : 'preserved', retentionScore, driftDismissed,
      driftedUnits: drifted ? [{ role: 'state', text: anchor.exact, weight: 1, score: retentionScore, reason: flipped ? 'negated' : 'changed' }] : [] };
  }
  const total = matches.reduce((sum, match) => sum + match.unit.weight, 0);
  const retentionScore = Math.min(1, matches.reduce((sum, match) => sum + match.score * match.unit.weight / total, 0));
  const subject = matches.filter(match => match.unit.role === 'subject').sort((a, b) => b.unit.weight - a.unit.weight)[0];
  const criticalLoss = matches.some(match => match.score < 0.5 && (match.unit.weight / total >= 0.2 || match === subject));
  const criticalFlip = matches.some(match => match.reason === 'negated' &&
    (match.unit.weight / total >= 0.2 || ['subject', 'action', 'state'].includes(match.unit.role)));
  const drifted = retentionScore < 0.65 || criticalLoss || criticalFlip;
  return { semanticStatus: drifted ? 'drifted' : 'preserved', retentionScore, driftDismissed,
    driftedUnits: matches.filter(match => match.score < 0.65).map(match => ({ ...match.unit, score: match.score, reason: match.reason ?? 'missing' })) };
}

interface Boundary { start: number; end: number; score: number }
/** Semiglobal edit distance: O(text.length * context.length), bounded 32-char context. */
function approximateBoundaries(text: string, context: string): Boundary[] {
  if (!context) return [];
  let costs = new Uint32Array(text.length + 1);
  let starts = Uint32Array.from({ length: text.length + 1 }, (_, i) => i);
  for (let i = 1; i <= context.length; i++) {
    const next = new Uint32Array(text.length + 1), nextStarts = new Uint32Array(text.length + 1);
    next[0] = i;
    for (let j = 1; j <= text.length; j++) {
      const substitute = costs[j - 1]! + (context[i - 1] === text[j - 1] ? 0 : 1);
      const remove = costs[j]! + 1, insert = next[j - 1]! + 1;
      next[j] = Math.min(substitute, remove, insert);
      nextStarts[j] = next[j] === substitute ? starts[j - 1]! : next[j] === remove ? starts[j]! : nextStarts[j - 1]!;
    }
    costs = next; starts = nextStarts;
  }
  const found: Boundary[] = [];
  for (let end = 1; end <= text.length; end++) {
    const score = 1 - costs[end]! / context.length;
    if (score >= 0.8 && end > starts[end]!) found.push({ start: starts[end]!, end, score });
  }
  return found;
}
function paragraphBreakCount(text: string): number { return (text.match(PARAGRAPH_BREAK_RE) ?? []).length; }
function boundaryFit(text: string, anchor: TextAnchor, start: number, end: number): number {
  const sides: number[] = [];
  if (anchor.prefix) sides.push(similarity(anchor.prefix, text.slice(Math.max(0, start - anchor.prefix.length), start)));
  if (anchor.suffix) sides.push(similarity(anchor.suffix, text.slice(end, end + anchor.suffix.length)));
  return sides.length ? sides.reduce((a, b) => a + b, 0) / sides.length : 0;
}
interface Candidate { start: number; end: number; score: number }
function refineEnd(text: string, anchor: TextAnchor, start: number, end: number): number {
  const terminal = anchor.exact.at(-1);
  if (!terminal || !/[。！？!?；;，,.]/.test(terminal) || text[end - 1] === terminal) return end;
  const at = text.lastIndexOf(terminal, end - 1);
  // Approximate contexts may absorb punctuation/space, never an entire clause.
  return at >= start && end - at <= 3 && /^[\s。！？!?；;，,.]*$/u.test(text.slice(at + 1, end)) ? at + 1 : end;
}
function chooseUnique<T extends Candidate>(candidates: T[], margin: number): T | undefined {
  candidates.sort((a, b) => b.score - a.score || a.start - b.start);
  const best = candidates[0];
  if (!best || candidates.some(candidate => (candidate.end <= best.start || candidate.start >= best.end) && best.score - candidate.score < margin)) return;
  return best;
}
/** Linear feature extraction and a fixed number of sliding clause windows per start. */
function fuzzyWindows(text: string, anchor: TextAnchor, prepared: ReturnType<typeof prepareSemantics>): Candidate[] {
  const quote = normalized(anchor.exact), chars = new Set(quote), bigrams = new Set<string>();
  for (let i = 1; i < quote.length; i++) bigrams.add(quote.slice(i - 1, i + 1));
  const parts = [...text.matchAll(/[^。！？!?；;，,.\r\n]+[。！？!?；;，,.]?/g)];
  const sizes = [0], charHits = [0], pairHits = [0], paragraphs: number[] = [];
  const breaks = [...text.matchAll(PARAGRAPH_BREAK_RE)].map(match => match.index);
  let paragraph = 0;
  for (const part of parts) {
    while (paragraph < breaks.length && breaks[paragraph]! < part.index) paragraph++;
    paragraphs.push(paragraph);
    const value = normalized(part[0]);
    let letters = 0, pairs = 0;
    for (let i = 0; i < value.length; i++) {
      if (chars.has(value[i]!)) letters++;
      if (i && bigrams.has(value.slice(i - 1, i + 1))) pairs++;
    }
    sizes.push(sizes.at(-1)! + value.length);
    charHits.push(charHits.at(-1)! + letters);
    pairHits.push(pairHits.at(-1)! + pairs);
  }
  // Keyword searches and character-name masking are shared by all windows.
  const unitHits = prepared.units.map(({ terms }) => {
    const hits = new Uint32Array(text.length + 1);
    for (const term of terms) for (const at of termPositions(text, term)) hits[at] = hits[at]! + 1;
    const counts = [0];
    let at = 0, count = 0;
    for (const part of parts) {
      while (at < part.index + part[0].length) count += hits[at++]!;
      counts.push(count);
    }
    return counts;
  });
  const total = prepared.units.reduce((sum, { unit }) => sum + unit.weight, 0);
  const expectedBreaks = paragraphBreakCount(anchor.exact), limit = Math.max(64, anchor.exact.length * 2 + 24);
  const scales = [0, 0.5, 0.75, 1, 1.25, 1.6, 2], ends = scales.map(() => 0);
  const best: Candidate[] = [];
  for (let i = 0; i < parts.length; i++) {
    const start = parts[i]!.index, seen = new Set<number>();
    for (let k = 0; k < scales.length; k++) {
      let j = Math.max(i, ends[k]!);
      while (j + 1 < parts.length && sizes[j + 1]! - sizes[i]! < quote.length * scales[k]! &&
        paragraphs[j + 1]! - paragraphs[i]! <= expectedBreaks &&
        parts[j + 1]!.index + parts[j + 1]![0].length - start <= limit) j++;
      ends[k] = j;
      if (seen.has(j)) continue;
      seen.add(j);
      const end = parts[j]!.index + parts[j]![0].length;
      if (end - start > limit || paragraphs[j]! - paragraphs[i]! > expectedBreaks) continue;
      const length = sizes[j + 1]! - sizes[i]!, pairs = pairHits[j + 1]! - pairHits[i]!;
      let weight = 0;
      for (let u = 0; u < unitHits.length; u++) if (unitHits[u]![j + 1]! > unitHits[u]![i]!) weight += prepared.units[u]!.unit.weight;
      if (!pairs && !weight) continue;
      const lexical = Math.min(1, 2 * pairs / Math.max(1, quote.length + length - 2));
      const coverage = (charHits[j + 1]! - charHits[i]!) / Math.max(1, quote.length + length);
      const semantic = total ? weight / total / (1 + Math.abs(length - quote.length) / Math.max(1, quote.length) * 0.25) : 0;
      const score = Math.max(lexical + coverage * 0.15, semantic);
      if (best.length === 24 && score < best.at(-1)!.score) continue;
      best.push({ start, end, score });
      best.sort((a, b) => b.score - a.score || a.start - b.start);
      if (best.length > 24) best.pop();
    }
  }
  return best;
}

export function resolveAnchor(text: string, anchor: TextAnchor, options: AnchorOptions = {}): AnchorResolution {
  const orphaned: AnchorResolution = { status: 'orphaned' };
  const expectedBreaks = paragraphBreakCount(anchor.exact);
  let prepared: ReturnType<typeof prepareSemantics> | undefined;
  const semantics = () => prepared ??= prepareSemantics(anchor, text, options);
  const resolved = (status: 'exact' | 'context' | 'fuzzy', start: number, end: number, confidence: number, matches?: UnitMatch[]): AnchorResolution => {
    const matchedText = text.slice(start, end);
    const trimmedEnd = end - (matchedText.match(/[\s\r\n]+$/)?.[0].length ?? 0);
    const endParagraphIndex = paragraphAt(text, Math.max(start, trimmedEnd - 1));
    return { status, start, end, paragraphIndex: paragraphAt(text, start), endParagraphIndex, matchedText, confidence,
      ...semanticRetention(anchor, matchedText, () => matches ?? unitMatches(semantics(), text, start, end)) };
  };
  const positions = occurrences(text, anchor.exact);
  const fullScore = anchor.prefix.length + anchor.suffix.length;
  let partialExact: { start: number; score: number } | undefined;
  if (positions.length) {
    const scored = positions.map(start => ({ start, score:
      (anchor.prefix && text.slice(0, start).endsWith(anchor.prefix) ? anchor.prefix.length : 0) +
      (anchor.suffix && text.slice(start + anchor.exact.length).startsWith(anchor.suffix) ? anchor.suffix.length : 0) }));
    const best = Math.max(...scored.map(item => item.score));
    const candidates = scored.filter(item => item.score === best);
    const selected = candidates.length === 1 ? candidates[0] : candidates.find(item => item.start === positions[anchor.occurrenceIndex]);
    if (selected && best === fullScore) return resolved('exact', selected.start, selected.start + anchor.exact.length, 1);
    if (selected && best > 0) partialExact = selected;
  }
  // Surviving boundaries touching each other are positive evidence of deletion.
  // Approximation must not turn a leftover boundary character into a new quote.
  if ((anchor.prefix && anchor.suffix && text.includes(anchor.prefix + anchor.suffix)) ||
    (!anchor.prefix && anchor.suffix && text.startsWith(anchor.suffix)) ||
    (anchor.prefix && !anchor.suffix && text.endsWith(anchor.prefix))) return orphaned;
  // Preserve exact-pair priority and ambiguity rejection before looking at edited boundaries.
  if (anchor.prefix && anchor.suffix) {
    const pairs: Array<[number, number]> = [];
    const endings = occurrences(text, anchor.suffix);
    for (const before of occurrences(text, anchor.prefix)) {
      const start = before + anchor.prefix.length;
      for (const end of endings) {
        if (end > start) pairs.push([start, end]);
        if (pairs.length > 1) return orphaned;
      }
    }
    if (pairs.length === 1) {
      const [start, boundaryEnd] = pairs[0]!;
      if (paragraphBreakCount(text.slice(start, boundaryEnd)) <= expectedBreaks) return resolved('context', start, boundaryEnd, 0.98);
      return orphaned;
    }
  }
  const prefixes = approximateBoundaries(text, anchor.prefix), suffixes = approximateBoundaries(text, anchor.suffix);
  const boundaryCandidates: Candidate[] = [];
  // A missing document-edge context is a real boundary, not an arbitrary paragraph index.
  const left = anchor.prefix ? prefixes : [{ start: 0, end: 0, score: 1 }];
  const right = anchor.suffix ? suffixes : [{ start: text.length, end: text.length, score: 1 }];
  for (const prefix of left) for (const suffix of right) {
    const start = prefix.end, end = refineEnd(text, anchor, start, suffix.start), length = end - start;
    if (length <= 0 || length > Math.max(256, anchor.exact.length * 3 + 32) || paragraphBreakCount(text.slice(start, end)) > expectedBreaks) continue;
    // A context starting inside the next clause cannot move a sentence boundary.
    if (/[。！？!?；;]/u.test(anchor.exact.at(-1) ?? '') && !/[。！？!?；;]/u.test(text[end - 1] ?? '')) continue;
    if (normalized(text.slice(start, end)).length < Math.max(1, Math.floor(normalized(anchor.exact).length / 4))) continue;
    const lexical = trackingSimilarity(anchor.exact, text.slice(start, end));
    // One-sided recovery requires surviving quotation evidence (deletion is not recovery).
    if ((!anchor.prefix || !anchor.suffix) && lexical < 0.5) continue;
    boundaryCandidates.push({ start, end, score: (prefix.score + suffix.score) / 2 * 0.95 + lexical * 0.05 });
  }
  if (boundaryCandidates.length) {
    const best = chooseUnique(boundaryCandidates, 0.04);
    return best ? resolved('context', best.start, best.end, best.score) : orphaned;
  }
  // A complete surviving side can identify a unique original occurrence in the same
  // paragraph. A historical duplicate in another paragraph must never inherit a deleted quote.
  const safePartial = partialExact && positions.length === 1 &&
    paragraphAt(text, partialExact.start) === anchor.paragraphIndex;
  if (partialExact && (safePartial || boundaryFit(text, anchor, partialExact.start, partialExact.start + anchor.exact.length) >= 0.8)) {
    return resolved('exact', partialExact.start, partialExact.start + anchor.exact.length, 0.92);
  }
  const candidates: Array<Candidate & { matches: UnitMatch[] }> = [];
  for (const window of fuzzyWindows(text, anchor, semantics())) {
    const matched = text.slice(window.start, window.end), lexical = trackingSimilarity(anchor.exact, matched);
    const matches = unitMatches(semantics(), text, window.start, window.end);
    const total = matches.reduce((sum, match) => sum + match.unit.weight, 0);
    const semantic = total ? matches.reduce((sum, match) => sum + match.score * match.unit.weight / total, 0) : 0;
    const strong = matches.filter(match => match.score >= 0.8);
    const semanticEvidence = strong.length >= 2 && new Set(strong.map(match => match.unit.role)).size >= 2 && semantic >= 0.8 &&
      !matches.some(match => match.unit.role === 'subject' && match.score === 0);
    if (lexical < 0.64 && !semanticEvidence) continue;
    const fit = boundaryFit(text, anchor, window.start, window.end);
    // Never let the remaining duplicate reclaim an occurrence that lost its own surroundings.
    if (fullScore && positions.some(at => at >= window.start && at + anchor.exact.length <= window.end &&
      boundaryFit(text, anchor, at, at + anchor.exact.length) < 0.8)) continue;
    const base = Math.max(lexical, semanticEvidence ? semantic * 0.8 + lexical * 0.2 : 0);
    const score = base * 0.94 + fit * 0.05 + 0.01 / (1 + Math.abs(paragraphAt(text, window.start) - anchor.paragraphIndex));
    if (score >= 0.68) candidates.push({ ...window, score, matches });
  }
  const best = chooseUnique(candidates, 0.06);
  return best ? resolved('fuzzy', best.start, best.end, best.score, best.matches) : orphaned;
}
