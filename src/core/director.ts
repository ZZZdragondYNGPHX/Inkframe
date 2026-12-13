import type {
  BackendCapabilities, BackendType, DraftCharacterSlot, ImageConnection, ModelProfile, NaiModelId,
  PromptMode, ShotRelation, ShotSpec, ShotSubjectLayout, VisualReference,
} from './types';

export function getBackendCapabilities(profile: ModelProfile, connection?: ImageConnection): BackendCapabilities {
  const notes: string[] = [];
  if (profile.backendType === 'nai') {
    const model = profile.naiParams?.model;
    const medium = model === 'nai-diffusion-5-full-medium';
    if (model?.startsWith('nai-diffusion-4-5-')) notes.push('角色站位自动吸附至 5×5 网格。');
    if (medium) notes.push('性能版不支持精准参考与局部重绘。');
    else if (model?.startsWith('nai-diffusion-5-')) notes.push('多张角色参考可能发生特征融合，精准参考与局部重绘暂不可联用。');
    return {
      imageInputs: true, identityReference: medium ? 'none' : 'global', maxReferences: medium ? 0 : 4,
      spatialControl: profile.naiParams?.useCharCaptions ? 'centers' : 'text',
      editing: medium ? 'none' : 'mask', notes,
    };
  }
  if (profile.backendType === 'openai') {
    const chat = profile.openaiParams?.apiMode === 'chat';
    return {
      imageInputs: true, identityReference: 'perSubject', spatialControl: 'text',
      editing: chat ? 'instruction' : 'mask', maxReferences: chat ? 6 : 4, notes,
    };
  }

  const workflow = profile.comfyParams?.workflowJson ?? '';
  const numbered = [...workflow.matchAll(/%ref_image_([1-9]\d*)%/g)];
  const references = new Set(numbered.map(match => match[1]));
  if (workflow.includes('%ref_image%')) references.add('1');
  const scene = workflow.includes('%scene_image%');
  const base = workflow.includes('%base_image%');
  const mask = workflow.includes('%mask_image%');
  const hasFiles = references.size > 0 || scene || base || mask;
  const proxy = connection?.type === 'comfyui' && connection.channel === 'st_proxy';
  if (proxy && hasFiles) notes.push('ST 代理不支持自动上传本地参考图，请切换直连通道或使用纯文本工作流');
  const regions = /%char_[1-9]\d*_[wh]%/.test(workflow);
  const centers = /%char_(?:coords|[1-9]\d*_[xy])%/.test(workflow);
  return {
    imageInputs: hasFiles && !proxy,
    identityReference: proxy || !references.size ? 'none' : numbered.length ? 'perSubject' : 'global',
    spatialControl: regions ? 'regions' : centers ? 'centers' : 'text',
    editing: proxy || !base ? 'none' : mask ? 'mask' : 'instruction',
    maxReferences: proxy ? 0 : references.size + Number(scene), notes,
  };
}

export function resolveDefaultUseCoords(profile?: ModelProfile, globalDefault?: boolean): boolean {
  if (profile?.backendType === 'nai' && profile.naiParams?.useCoords !== undefined) {
    return profile.naiParams.useCoords;
  }
  return globalDefault ?? true;
}

export function clampStageCoord(v: number): number {
  return Number.isNaN(v) ? 0.5 : Math.min(0.95, Math.max(0.05, v));
}

export function snapNaiV45Coord(v: number): number {
  return (2 * Math.floor(clampStageCoord(v) * 5) + 1) / 10;
}

type Center = Pick<ShotSubjectLayout, 'x' | 'y'>;
type EffectiveNaiModel = NaiModelId | `${NaiModelId}-inpainting`;

export function resolveEffectiveNaiModel(profile: ModelProfile,
  shotOrRefs?: Pick<ShotSpec, 'references'> | readonly Pick<VisualReference, 'role'>[]): EffectiveNaiModel | undefined {
  if (profile.backendType !== 'nai') return;
  const model = profile.naiParams?.model;
  const refs = shotOrRefs && 'references' in shotOrRefs ? shotOrRefs.references : shotOrRefs;
  if (!model || model === 'nai-diffusion-5-full-medium' ||
      !refs?.some(ref => ref.role === 'base') || !refs.some(ref => ref.role === 'mask')) return model;
  return model === 'nai-diffusion-5-curated' ? 'nai-diffusion-4-5-curated-inpainting' : `${model}-inpainting`;
}

export function normalizeShotSubjectCenter(center: Center, model: EffectiveNaiModel): Center {
  const normalize = model.startsWith('nai-diffusion-4-5-') ? snapNaiV45Coord : clampStageCoord;
  return { x: normalize(center.x), y: normalize(center.y) };
}

function defaultCenter(index: number, count: number): Center {
  if (count === 1) return { x: 0.5, y: 0.5 };
  if (count === 2) return { x: index === 0 ? 0.3 : 0.7, y: 0.5 };
  if (count === 3) return { x: [0.22, 0.5, 0.78][index]!, y: index === 1 ? 0.48 : 0.52 };
  return { x: (15 + 70 * index / (count - 1)) / 100, y: 0.5 };
}

function nameKey(name: string): string {
  return name.normalize('NFKC').trim().replace(/^@/, '').replace(/\s+/g, ' ').toLowerCase();
}

/** Reserve exact matches first so a name-only slot cannot steal another slot's layout. */
export function matchSubjects(slots: readonly DraftCharacterSlot[], subjects: readonly ShotSubjectLayout[]) {
  const matches = slots.map((): ShotSubjectLayout | undefined => undefined);
  const available = new Set(subjects);
  function matchBy(matchesSlot: (slot: DraftCharacterSlot, subject: ShotSubjectLayout) => boolean) {
    slots.forEach((slot, i) => {
      if (matches[i]) return;
      for (const subject of available) {
        if (!matchesSlot(slot, subject)) continue;
        matches[i] = subject;
        available.delete(subject);
        break;
      }
    });
  }
  matchBy((slot, subject) => !!slot.slotId && slot.slotId === subject.slotId);
  matchBy((slot, subject) => !!slot.cardId && slot.cardId === subject.characterId);
  matchBy((slot, subject) => !(slot.cardId && subject.characterId) && nameKey(slot.name) === nameKey(subject.name));
  return matches;
}

export function swapShotSubjectsLeftRight(shot: ShotSpec): ShotSpec {
  return {
    ...shot,
    subjects: shot.subjects.map(subject => ({
      ...subject, x: Number((1 - clampStageCoord(subject.x)).toFixed(12)),
      gazeTarget: subject.gazeTarget === 'left' ? 'right' : subject.gazeTarget === 'right' ? 'left' : subject.gazeTarget,
    })),
  };
}

export interface DefaultShotOptions {
  previousShot?: ShotSpec;
  relation?: ShotRelation;
  useCoords?: boolean;
  parentCandidateId?: string;
}

export function createDefaultShotSpec(characters: readonly DraftCharacterSlot[], options: DefaultShotOptions = {}): ShotSpec {
  const relation = options.relation ?? 'new';
  const previous = relation === 'new' ? undefined : options.previousShot;
  const sameScene = relation === 'scene_cut' ? undefined : previous;
  const matched = matchSubjects(characters, sameScene?.subjects ?? []);
  const reserved = new Set(characters.map((slot, i) => slot.slotId || matched[i]?.slotId));
  const used = new Set<string>();
  const remapped = new Map<string, string>();
  const subjects = characters.map((slot, i): ShotSubjectLayout => {
    const old = matched[i];
    let slotId = slot.slotId || old?.slotId;
    if (!slotId || used.has(slotId)) {
      const prefix = 'slot-' + (nameKey(slot.name).replace(/ /g, '-') || i + 1);
      slotId = prefix;
      for (let n = 2; used.has(slotId) || reserved.has(slotId); n++) slotId = `${prefix}-${n}`;
    }
    used.add(slotId);
    if (old) remapped.set(old.slotId, slotId);
    return {
      ...defaultCenter(i, characters.length),
      ...(slot.center && { x: clampStageCoord(slot.center.x), y: clampStageCoord(slot.center.y) }),
      w: Math.max(0.1, Math.min(0.5, 0.9 / characters.length)), h: 0.7,
      depth: 'middle', ...old, slotId, name: slot.name, characterId: slot.cardId ?? old?.characterId,
    };
  });
  for (const subject of subjects) {
    const gaze = subject.gazeTarget;
    if (gaze && !['viewer', 'left', 'right'].includes(gaze)) subject.gazeTarget = remapped.get(gaze);
  }
  const shot: ShotSpec = {
    framing: relation === 'detail' ? 'close' : sameScene?.framing ?? 'auto',
    angle: sameScene?.angle ?? 'auto', relation, parentCandidateId: options.parentCandidateId,
    useCoords: options.useCoords ?? previous?.useCoords ?? true, subjects,
    // A fresh shot must never silently reapply the preceding edit's base image or mask.
    references: (previous?.references ?? [])
      .filter(ref => ref.role !== 'base' && ref.role !== 'mask' &&
        (sameScene || (ref.role !== 'environment' && ref.role !== 'composition')))
      .map(ref => ({ ...ref })),
  };
  return relation === 'reverse' ? swapShotSubjectsLeftRight(shot) : shot;
}

export function compileDirectorDirectives(shot: ShotSpec | undefined, promptMode: PromptMode, backendType: BackendType,
  options?: { usesNativeCoords?: boolean }) {
  const subjectDirectives: Record<string, string> = Object.create(null);
  const subjectNegativeDirectives: Record<string, string> = Object.create(null);
  if (!shot) {
    // Keep the serialized empty-shot result unchanged.
    return Object.defineProperty({ sceneDirectives: '', subjectDirectives, subjectNegativeDirectives },
      'subjectNegativeDirectives', { enumerable: false });
  }
  const usesNativeCoords = options?.usesNativeCoords ?? (backendType === 'nai' && Boolean(shot.useCoords));
  const tags = promptMode === 'tags';
  const framing = { auto: '', close: 'close-up', medium: tags ? 'upper body' : 'medium shot', wide: 'wide shot' }[shot.framing];
  const angle = { auto: '', eye: tags ? 'eye level' : 'at eye level', high: 'from above', low: 'from below', dutch: tags ? 'dutch angle' : 'at a Dutch angle' }[shot.angle];
  const relation = tags
    ? { new: '', continue: 'same setting', reverse: 'reverse shot', detail: 'close-up', scene_cut: 'new setting' }
    : { new: '', continue: 'Keep the previous setting', reverse: 'Use the reverse angle', detail: 'Focus on the detail', scene_cut: 'Cut to a new setting' };
  const camera = framing ? `Use a ${framing}` : angle ? 'Show the scene' : '';
  const parts = tags ? [framing, angle] : [[camera, angle].filter(Boolean).join(' ')];
  parts.push(relation[shot.relation], shot.editInstruction?.trim() ?? '');
  const unique = [...new Set(parts.filter(Boolean))];
  const sceneDirectives = tags ? unique.join(', ')
    : unique.map(part => /[.!?。！？]$/.test(part) ? part : part + '.').join(' ');
  for (const subject of shot.subjects) {
    const side = subject.x < 0.4 ? 'on the left' : subject.x > 0.6 ? 'on the right' : 'in the center';
    const depth = { front: 'in the foreground', middle: 'in the middle distance', back: 'in the background' }[subject.depth];
    const target = subject.gazeTarget;
    subjectNegativeDirectives[subject.slotId] = target && target !== 'viewer' ? 'looking at viewer' : '';
    const other = shot.subjects.find(item => item.slotId === target);
    const gaze = target === 'viewer' ? (tags ? 'looking at viewer' : 'looking at the viewer')
      : target === 'left' || target === 'right' ? `looking ${target}`
      : other ? (tags ? 'looking at another' : `looking at ${other.name}`) : '';
    const position = usesNativeCoords ? '' : side;
    const fragments = [position, tags && subject.depth === 'middle' ? '' : depth, gaze].filter(Boolean);
    subjectDirectives[subject.slotId] = tags ? fragments.join(', ') : `${subject.name} is ${fragments.join(', ')}.`;
  }
  return { sceneDirectives, subjectDirectives, subjectNegativeDirectives };
}

export function resolveShotCharCenters(uniqueSlots: readonly DraftCharacterSlot[], shot: ShotSpec | undefined, profile: ModelProfile) {
  const params = profile.naiParams;
  if (profile.backendType !== 'nai' || !params?.useCharCaptions) {
    return { centers: [], useCoords: false, overflowCharacters: [] };
  }
  const model = resolveEffectiveNaiModel(profile, shot)!;
  const limit = model.startsWith('nai-diffusion-5-') ? 22 : 6;
  const matched = matchSubjects(uniqueSlots, shot?.subjects ?? []).slice(0, limit);
  const useCoords = !!shot?.useCoords && matched.some(Boolean);
  return {
    centers: matched.map(subject => useCoords && subject
      ? normalizeShotSubjectCenter(subject, model) : { x: 0.5, y: 0.5 }),
    useCoords, overflowCharacters: uniqueSlots.slice(limit).map(slot => slot.name),
  };
}

export function summarizeShotSpec(shot: ShotSpec): string {
  const count = shot.subjects.length;
  const cast = ['空镜', '单人', '双人', '三人'][count] ?? `${count}人`;
  const framing = { auto: '自动景别', close: '特写', medium: '中景', wide: '远景' }[shot.framing];
  const angle = { auto: '自动机位', eye: '平视', high: '俯拍', low: '仰拍', dutch: '斜角' }[shot.angle];
  const relation = { new: '新镜头', continue: '接上一镜', reverse: '反打', detail: '切细节', scene_cut: '换场' }[shot.relation];
  return [cast + framing, angle, relation, shot.useCoords ? '坐标站位' : '文字站位'].join(' · ');
}
