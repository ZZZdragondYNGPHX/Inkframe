import { joinPromptParts, splitTrailingTextBlock } from './charExpand';
import { computeDeterministicDigest } from './continuity';
import { createDefaultShotSpec } from './director';
import { stripThinkBlocks } from './promptProtocol';
import type {
  CritiqueFinding, CritiquePredicate, CritiqueStatus, DraftCharacterSlot, PromptDraft,
  SentenceAnnotation, UsedFactSnapshot, VisualCritique,
} from './types';

interface CritiqueOptions {
  candidateId?: string;
  usedFacts?: readonly UsedFactSnapshot[];
}

function key(text: string): string {
  return text.normalize('NFKC').trim().replace(/^@/, '').replace(/\s+/g, ' ').toLowerCase();
}

function predicateId(category: string, predicate: string, factId?: string): string {
  return 'p-' + computeDeterministicDigest([category, key(predicate), factId]).slice(-16);
}

function sameSlotIdentity(a: DraftCharacterSlot, b: DraftCharacterSlot): boolean {
  return Boolean(a.cardId && b.cardId && a.cardId === b.cardId) || key(a.name) === key(b.name);
}

function hasRepeatedSlot(slot: DraftCharacterSlot, slots: DraftCharacterSlot[]): boolean {
  return slots.some(other => other !== slot && sameSlotIdentity(other, slot));
}

function slotLabel(slot: DraftCharacterSlot, slots: DraftCharacterSlot[]): string {
  return hasRepeatedSlot(slot, slots) ? `${slot.name.trim()}（角色${slots.indexOf(slot) + 1}）` : slot.name.trim();
}

function usedFactsFor(annotation: SentenceAnnotation, options: CritiqueOptions, slots = annotation.draft.characters): UsedFactSnapshot[] {
  const candidateId = options.candidateId ?? annotation.selectedCandidateId;
  const facts = options.usedFacts ?? annotation.candidates.find(candidate => candidate.id === candidateId)?.lineage?.usedFacts ?? [];
  return facts.filter(fact => fact.field !== '__cleared__' && fact.value.trim()).map(fact => {
    // The ledger can record the same prop both in a character's hand and under obj:.../owner.
    const ownership = fact.entityId.startsWith('obj:') && fact.field === 'owner' && fact.value.startsWith('char:');
    const entityId = ownership ? fact.value : fact.entityId;
    if (!entityId.startsWith('char:')) return fact;
    const id = entityId.slice(5);
    const label = ownership ? id : fact.entityLabel || id;
    const slot = slots.find(slot => slot.cardId === id) ??
      slots.find(slot => key(slot.name) === key(id) || key(slot.name) === key(label));
    return {
      ...fact, entityId, entityLabel: slot ? slotLabel(slot, slots) : label,
      ...(fact.field === '__default_dynamic__' ? { field: fact.category } : {}),
      ...(ownership ? { category: 'held_item' as const, field: 'held_item', value: fact.entityLabel } : {}),
    };
  });
}

interface Subject { id: string; name: string }

export function buildCritiquePredicates(annotation: SentenceAnnotation, options: CritiqueOptions = {}): CritiquePredicate[] {
  const candidate = annotation.candidates.find(item => item.id === (options.candidateId ?? annotation.selectedCandidateId));
  const quote = candidate?.quoteSnapshot ?? annotation.anchor.exact;
  const rewritten = quote !== annotation.anchor.exact;
  const units = rewritten ? [] : annotation.anchor.semanticUnits?.filter(unit => unit.text.trim()) ?? [];
  const slots = rewritten ? [] : annotation.draft.characters;
  const absent = new Set(units.filter(unit => unit.role === 'subject' && unit.negated)
    .flatMap(unit => [unit.text, ...(unit.aliases ?? [])].map(key)));
  for (const slot of slots) if (absent.has(key(slot.name))) absent.add(key(slotLabel(slot, slots)));
  const facts = usedFactsFor(annotation, options, slots).filter(fact => !fact.entityId.startsWith('char:') || !absent.has(key(fact.entityLabel)));
  const items: CritiquePredicate[] = [];
  const subjects = new Map<string, Subject>();
  const details = new Map<string, CritiquePredicate>();

  function subject(name: string, weight = 1) {
    const existing = subjects.get(key(name));
    if (existing) return existing;
    const predicate = `画面中出现${name.trim()}`;
    const actor = { id: predicateId('subject', predicate), name: name.trim() };
    items.push({ id: actor.id, category: 'subject', predicate, weight });
    subjects.set(key(name), actor);
    return actor;
  }

  // Emit all presence checks before their dependents, including actors known only to a snapshot.
  for (const unit of units) {
    if (unit.role !== 'subject' || unit.negated) continue;
    const names = [unit.text, ...(unit.aliases ?? [])].map(key).filter(Boolean);
    const slot = slots.find(slot => names.includes(key(slot.name)));
    const actor = subject(slot ? slotLabel(slot, slots) : unit.text, unit.weight);
    for (const name of names) if (!subjects.has(name)) subjects.set(name, actor);
  }
  for (const slot of slots) if (slot.name.trim() && !absent.has(key(slot.name))) subject(slotLabel(slot, slots));
  const factOwners = facts.map(fact => fact.entityId.startsWith('char:') ? subject(fact.entityLabel) : undefined);

  function detail(category: string, value: string, weight: number, owner?: Subject, fact?: UsedFactSnapshot) {
    const label = owner?.name ?? (fact?.entityId.startsWith('obj:') ? fact.entityLabel : '');
    const text = label && value.startsWith(label) ? value.slice(label.length).trim() || value : value;
    const normalized = `${owner?.id ?? label}|${key(text)}`;
    const existing = details.get(normalized);
    if (existing && (!fact || existing.category === category)) {
      existing.weight = Math.max(existing.weight, weight);
      return;
    }
    const field = fact?.category === 'held_item' ? '手持' : fact?.field && fact.field !== category ? `${fact.field}为` : '';
    const predicate = (label ? `${label}：` : '') + field + text;
    const item: CritiquePredicate = {
      id: predicateId(category, predicate, fact?.factId), category, predicate, weight, factId: fact?.factId, precondition: owner?.id,
    };
    items.push(item);
    details.set(normalized, item);
  }

  // Prefer the frozen fact ID when the same detail also appears in the semantic units.
  facts.forEach((fact, i) => detail(fact.category, fact.value.trim(), 1, factOwners[i], fact));
  const actors = new Set(subjects.values());
  const byName = [...subjects].sort(([a], [b]) => b.length - a.length);
  let active = actors.size === 1 ? [...actors][0] : undefined;
  for (const unit of units) {
    if (unit.role === 'subject') {
      active = unit.negated ? undefined : subjects.get(key(unit.text));
      if (unit.negated) detail(unit.role, `画面中不应出现${unit.text.trim()}`, unit.weight);
      continue;
    }
    const text = unit.text.trim();
    const named = byName.find(([name]) => key(text).startsWith(name))?.[1];
    const owner = unit.role === 'setting' ? undefined : named ?? active;
    detail(unit.role, unit.negated ? `不应出现「${text}」` : text, unit.weight, owner);
  }
  const fallback = rewritten || (!units.length && !facts.length);
  for (const slot of slots) {
    if (!slot.dynamicOverride || slot.dynamicMode === 'empty' || absent.has(key(slot.name))) continue;
    // Facts and semantic units do not identify individual panels of a repeated character.
    if (!fallback && !hasRepeatedSlot(slot, slots)) continue;
    const owner = subjects.get(key(slotLabel(slot, slots)));
    for (const value of splitTrailingTextBlock(slot.dynamicOverride).body.split(/[,，;；\n]/).map(part => part.trim()).filter(Boolean)) {
      detail('dynamic', value, 1, owner);
    }
  }
  if (fallback && quote.trim()) detail('quote', quote.trim(), 1);
  return items;
}

const VISION_SYSTEM_PROMPT = `你是 SceneWeave 视觉连续性审核员。请对照给定插画与「原子视觉核查清单」，逐项客观判断画面是否符合剧情事实。
规则：
1. 严格区分四种结论：pass（画面明确符合）、fail（画面明确冲突或缺失）、not_visible（因构图裁切或遮挡无法判断）、uncertain（模糊难以确认）。
2. 若前置条件未满足（例如主体不在画面内），后续依赖该主体的细节必须判为 not_visible，禁止编造错误。
3. 严禁给出空泛审美评价；observation 需用简短中文说明画面实际呈现。
4. 仅当 status 为 fail 时填写 repairMode（prompt / edit / inpaint）与简短中文/英文修复建议 repairHint。
5. 严格输出合法 JSON 对象，禁止 Markdown 包裹或额外说明。`;

const statuses: CritiqueStatus[] = ['pass', 'fail', 'not_visible', 'uncertain'];
const repairModes: NonNullable<CritiqueFinding['repairMode']>[] = ['prompt', 'edit', 'inpaint'];
const findingFields = {
  predicateId: { type: 'string' }, status: { enum: statuses }, observation: { type: 'string', minLength: 1 },
  confidence: { type: 'number', minimum: 0, maximum: 1 },
  repairMode: { enum: repairModes }, repairHint: { type: 'string', minLength: 1 },
};

export function buildVisionCritiqueMessages(imageDataUrl: string, annotation: SentenceAnnotation, predicates: readonly CritiquePredicate[]): [
  { role: 'system'; content: string },
  { role: 'user'; content: [{ type: 'text'; text: string }, { type: 'image_url'; image_url: { url: string } }] },
] {
  const schema = {
    type: 'object', additionalProperties: false, required: ['findings'],
    properties: { findings: { type: 'array', items: {
      type: 'object', additionalProperties: false, required: ['predicateId', 'status', 'observation'],
      properties: { ...findingFields, predicateId: { enum: predicates.map(item => item.id) } },
      if: { properties: { status: { const: 'fail' } } },
      else: { not: { anyOf: [{ required: ['repairMode'] }, { required: ['repairHint'] }] } },
    } } },
  };
  const checklist = predicates.map(({ id, predicate, category, precondition }) => ({ predicateId: id, category, predicate, precondition }));
  const text = [
    `剧情原句：${JSON.stringify(predicates.find(item => item.category === 'quote')?.predicate ?? annotation.anchor.exact)}`,
    '原子视觉核查清单（precondition 指向必须先通过的 predicateId，每项仅返回一次）：',
    JSON.stringify(checklist), 'JSON Schema:', JSON.stringify(schema),
  ].join('\n');
  return [
    { role: 'system', content: VISION_SYSTEM_PROMPT },
    { role: 'user', content: [{ type: 'text', text }, { type: 'image_url', image_url: { url: imageDataUrl } }] },
  ];
}

export function computeCritiqueMetrics(findings: readonly Pick<CritiqueFinding, 'status' | 'weight'>[]) {
  let passedWeight = 0, judgeableWeight = 0, totalWeight = 0;
  for (const { status, weight } of findings) {
    totalWeight += weight;
    if (status === 'pass' || status === 'fail') judgeableWeight += weight;
    if (status === 'pass') passedWeight += weight;
  }
  return {
    passRate: judgeableWeight > 0 ? passedWeight / judgeableWeight : 0,
    coverageRate: totalWeight > 0 ? judgeableWeight / totalWeight : 0,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

type Observation = Pick<CritiqueFinding, 'status' | 'observation' | 'confidence' | 'repairMode' | 'repairHint'>;

export function parseVisionCritiqueResponse(raw: string, candidateId: string, predicates: readonly CritiquePredicate[]): VisualCritique {
  const text = stripThinkBlocks(raw).text.replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
  const data: unknown = JSON.parse(text);
  if (!isRecord(data) || Object.keys(data).length !== 1 || !Array.isArray(data.findings)) {
    throw new Error('视觉质检响应必须是仅含 findings 数组的 JSON 对象');
  }
  const ids = new Set(predicates.map(item => item.id));
  const observations = new Map<string, Observation>();
  for (const entry of data.findings as unknown[]) {
    if (!isRecord(entry) || Object.keys(entry).some(field => !Object.hasOwn(findingFields, field))) {
      throw new Error('findings 条目无效或含未约定字段');
    }
    const { predicateId, observation, confidence, repairMode, repairHint } = entry;
    if (typeof predicateId !== 'string' || !ids.has(predicateId) || observations.has(predicateId)) {
      throw new Error('predicateId 缺失、未知或重复');
    }
    const status = statuses.find(value => entry.status === value);
    if (!status) throw new Error('质检 status 无效');
    if (typeof observation !== 'string' || !observation.trim()) throw new Error('observation 必须为非空字符串');
    const result: Observation = { status, observation: observation.trim() };
    if (confidence !== undefined) {
      if (typeof confidence !== 'number' || !(confidence >= 0 && confidence <= 1)) throw new Error('confidence 必须为 0 到 1 的数值');
      result.confidence = confidence;
    }
    if (status !== 'fail' && (repairMode !== undefined || repairHint !== undefined)) throw new Error('仅 fail 可给出修复建议');
    if (repairMode !== undefined) {
      result.repairMode = repairModes.find(value => value === repairMode);
      if (!result.repairMode) throw new Error('repairMode 无效');
    }
    if (repairHint !== undefined) {
      if (typeof repairHint !== 'string' || !repairHint.trim()) throw new Error('repairHint 必须为非空字符串');
      result.repairHint = repairHint.trim();
    }
    observations.set(predicateId, result);
  }

  // The model supplies observations only. Identity, weights and provenance stay local.
  const findings = predicates.map(({ id, factId, category, predicate, weight, precondition }): CritiqueFinding => {
    let result = observations.get(id);
    if (result && result.status !== 'not_visible' && precondition && observations.get(precondition)?.status !== 'pass') {
      result = { status: 'not_visible', observation: '主体未确认出现，无法核查此细节。' };
    }
    return {
      id: `${candidateId}:${id}`, predicateId: id, factId, category, predicate, weight, source: 'vision',
      ...(result ?? { status: 'uncertain', observation: '未返回此项判断。' }),
    };
  });
  return { candidateId, createdAt: Date.now(), source: 'vision', findings, ...computeCritiqueMetrics(findings) };
}

function appendCorrection(prompt: string, correction: string): string {
  const { body, textBlock } = splitTrailingTextBlock(prompt);
  const present = new Set(body.split(/[,，]/).map(key));
  const missing = correction.split(/[,，]/).filter(part => {
    const term = key(part);
    if (!term || present.has(term)) return false;
    present.add(term);
    return true;
  });
  const updatedBody = missing.length ? joinPromptParts(body, ...missing) : body;
  return textBlock ? [updatedBody, textBlock].filter(Boolean).join('\n') : updatedBody;
}

export function buildSurgicalRepairPlan(annotation: SentenceAnnotation, critique: VisualCritique,
  options: CritiqueOptions & { useBaseImage?: boolean } = {}) {
  const failed = critique.findings.filter(item => item.status === 'fail');
  const keep = critique.findings.filter(item => item.status === 'pass').map(item => item.predicate);
  const promptPatch: Partial<PromptDraft> = {};
  if (!failed.length) return { promptPatch, editInstruction: '', summary: '没有明确冲突，无需修正。' };

  const { draft } = annotation;
  const facts = usedFactsFor(annotation, { ...options, candidateId: options.candidateId ?? critique.candidateId });
  const labels = draft.characters.map(slot => slotLabel(slot, draft.characters));
  for (const finding of failed) {
    const fact = finding.factId ? facts.find(item => item.factId === finding.factId) : undefined;
    const index = labels.findIndex(label => fact
      ? fact.entityId.startsWith('char:') && label === fact.entityLabel
      : finding.predicate.startsWith(`${label}：`));
    if (index < 0) {
      const target = fact?.entityId === 'scene' ? fact.value : finding.predicate;
      promptPatch.basePrompt = appendCorrection(promptPatch.basePrompt ?? draft.basePrompt, target);
      continue;
    }
    const characters = promptPatch.characters ??= draft.characters.map(slot => ({ ...slot }));
    const slot = characters[index]!;
    const target = fact?.value ?? finding.predicate.slice(labels[index]!.length + 1);
    slot.dynamicOverride = appendCorrection(slot.dynamicMode === 'empty' ? '' : slot.dynamicOverride ?? '', target);
    slot.dynamicMode = 'resolved';
  }
  const fixes = failed.map(({ predicate, repairHint }) => repairHint && repairHint !== predicate
    ? `${predicate}（${repairHint}）` : predicate);
  const preserve = keep.length ? `（${keep.join('、')}）` : '';
  const editInstruction = `保持已符合的要素不变${preserve}，仅修正以下内容：${fixes.join('；')}。`;
  promptPatch.shot = { ...(draft.shot ?? createDefaultShotSpec(draft.characters, { useCoords: false })), editInstruction };
  if (options.useBaseImage !== true) {
    promptPatch.shot.references = promptPatch.shot.references.filter(ref => ref.role !== 'base' && ref.role !== 'mask');
    delete promptPatch.shot.parentCandidateId;
  }
  const summary = `修正 ${failed.length} 项（${failed.map(item => item.predicate).join('、')}），保留 ${keep.length} 项${preserve}。`;
  return { promptPatch, editInstruction, summary };
}
