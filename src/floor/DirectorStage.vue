<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import type {
  BackendCapabilities,
  CharacterCard,
  DraftCharacterSlot,
  ImageCandidate,
  ImageConnection,
  ImageDimensions,
  ModelProfile,
  ShotAngle,
  ShotFraming,
  ShotRelation,
  ShotSpec,
  ShotSubjectLayout,
  SubjectDepth,
  VisualReference,
  VisualReferenceRole,
} from '../core/types';
import { findCharacter, mergeCharacterCards } from '../core/charExpand';
import {
  clampStageCoord,
  createDefaultShotSpec,
  getBackendCapabilities,
  resolveDefaultUseCoords,
  resolveShotCharCenters,
  snapNaiV45Coord,
  summarizeShotSpec,
  swapShotSubjectsLeftRight,
} from '../core/director';
import { isServerImagePath } from '../st/files';
import { settings } from '../state/settings';
import { InkButton, InkInput, InkSwitch, SvgIcon } from '../ui/components';

const props = defineProps<{
  shot?: ShotSpec;
  characters: DraftCharacterSlot[];
  dimensions: ImageDimensions;
  profile?: ModelProfile;
  connection?: ImageConnection;
  globalCharacters: CharacterCard[];
  chatCharacters: CharacterCard[];
  previousShot?: ShotSpec;
  candidates: ImageCandidate[];
}>();

const emit = defineEmits<{
  'update:shot': [shot: ShotSpec | undefined];
}>();

const FRAMING_OPTIONS: ReadonlyArray<{ value: ShotFraming; label: string }> = [
  { value: 'auto', label: '自动' },
  { value: 'close', label: '特写' },
  { value: 'medium', label: '中景' },
  { value: 'wide', label: '远景' },
];

const ANGLE_OPTIONS: ReadonlyArray<{ value: ShotAngle; label: string }> = [
  { value: 'auto', label: '自动' },
  { value: 'eye', label: '平视' },
  { value: 'high', label: '俯拍' },
  { value: 'low', label: '仰拍' },
  { value: 'dutch', label: '斜角' },
];

const RELATION_OPTIONS: ReadonlyArray<{ value: ShotRelation; label: string }> = [
  { value: 'new', label: '新镜头' },
  { value: 'continue', label: '接上一镜' },
  { value: 'reverse', label: '反打' },
  { value: 'detail', label: '切细节' },
  { value: 'scene_cut', label: '换场' },
];

const DEPTH_OPTIONS: ReadonlyArray<{ value: SubjectDepth; label: string }> = [
  { value: 'front', label: '前景' },
  { value: 'middle', label: '中景' },
  { value: 'back', label: '远景' },
];

const REF_ROLE_LABELS: Record<VisualReferenceRole, string> = {
  base: '修改底图',
  identity: '角色基准',
  environment: '环境基准',
  style: '画风参考',
  outfit: '服装参考',
  composition: '构图参考',
  mask: '局部遮罩',
};

const NAI_GRID_POINTS = [10, 30, 50, 70, 90] as const;

interface DragPreviewState {
  slotId: string;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  x: number;
  y: number;
  moved: boolean;
}

const stageRef = ref<HTMLElement | null>(null);
const selectedSlotId = ref<string | null>(null);
const dragPreview = ref<DragPreviewState | null>(null);
const suppressNextStageClick = ref(false);
const selectedCandidateRefId = ref<string>('');
const draftRefStrengths = ref<Record<string, number>>({});
const draftEditStrength = ref<number | null>(null);
let capturedTokenEl: HTMLElement | null = null;

const mergedCharacters = computed(() =>
  mergeCharacterCards(props.globalCharacters, props.chatCharacters),
);

const isCustomShot = computed(() => Boolean(props.shot));

const isNaiV45 = computed(
  () =>
    props.profile?.backendType === 'nai' &&
    Boolean(props.profile.naiParams?.model?.startsWith('nai-diffusion-4-5-')),
);

const displayShot = computed<ShotSpec>(() => {
  if (props.shot) return props.shot;
  return createDefaultShotSpec(props.characters, {
    previousShot: props.previousShot,
    useCoords: resolveDefaultUseCoords(props.profile, settings.directorUseCoordsByDefault),
  });
});

const summaryText = computed(() => summarizeShotSpec(displayShot.value));

const stageStyle = computed(() => {
  const width = Math.max(64, props.dimensions.width || 832);
  const height = Math.max(64, props.dimensions.height || 1216);
  const ratio = Math.max(0.45, Math.min(2.4, width / height));
  const maxHeight = 220;
  return {
    aspectRatio: `${width} / ${height}`,
    width: `min(100%, ${Math.round(maxHeight * ratio)}px)`,
    maxHeight: `${maxHeight}px`,
  };
});

const showPreviousGhost = computed(
  () =>
    Boolean(
      props.previousShot &&
        props.previousShot.subjects.length > 0 &&
        (displayShot.value.relation === 'continue' || displayShot.value.relation === 'reverse'),
    ),
);

const selectedSubject = computed<ShotSubjectLayout | null>(() => {
  const subjects = displayShot.value.subjects;
  if (subjects.length === 0) return null;
  if (selectedSlotId.value) {
    const found = subjects.find((item) => item.slotId === selectedSlotId.value);
    if (found) return found;
  }
  return subjects[0] ?? null;
});

const otherSubjects = computed<ShotSubjectLayout[]>(() => {
  const active = selectedSubject.value;
  if (!active) return [];
  return displayShot.value.subjects.filter((item) => item.slotId !== active.slotId);
});

const validCandidates = computed<ImageCandidate[]>(() =>
  props.candidates.filter((candidate) => isServerImagePath(candidate.path)),
);

const activeCandidateForRef = computed<ImageCandidate | null>(() => {
  if (validCandidates.value.length === 0) return null;
  const chosen = validCandidates.value.find((item) => item.id === selectedCandidateRefId.value);
  return chosen ?? validCandidates.value[validCandidates.value.length - 1] ?? null;
});

const hasBaseReference = computed(() =>
  displayShot.value.references.some((item) => item.role === 'base'),
);

const attachableCharacterRefs = computed(() => {
  const existing = displayShot.value.references;
  const seen = new Set<string>();
  const items: Array<{ card: CharacterCard; path: string }> = [];
  for (const slot of props.characters) {
    const card = findCharacter(mergedCharacters.value, slot.name, slot.cardId);
    if (!card || seen.has(card.id)) continue;
    seen.add(card.id);
    const path = card.referenceImage || card.avatarImage;
    if (!path || !isServerImagePath(path)) continue;
    const alreadyAttached = existing.some(
      (ref) => ref.role === 'identity' && (ref.characterId === card.id || ref.path === path),
    );
    if (!alreadyAttached) {
      items.push({ card, path });
    }
  }
  return items;
});

const capabilities = computed<BackendCapabilities | null>(() =>
  props.profile ? getBackendCapabilities(props.profile, props.connection) : null,
);

const uniqueCharacterSlots = computed<DraftCharacterSlot[]>(() => {
  const seen = new Set<string>();
  return props.characters.filter((slot) => {
    const key =
      findCharacter(mergedCharacters.value, slot.name, slot.cardId)?.id ??
      slot.name.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
});

const centerResolution = computed(() =>
  props.profile
    ? resolveShotCharCenters(uniqueCharacterSlots.value, displayShot.value, props.profile)
    : { centers: [], useCoords: false, overflowCharacters: [] as string[] },
);

const spatialCapabilityLabel = computed(() => {
  const caps = capabilities.value;
  if (!caps) return '';
  if (caps.spatialControl === 'regions') return '区域坐标控制';
  if (caps.spatialControl === 'centers') return '原生坐标站位';
  return '提示词文字站位';
});

const editingCapabilityLabel = computed(() => {
  const caps = capabilities.value;
  if (!caps) return '';
  if (caps.editing === 'mask') return '支持底图 / 局部重绘';
  if (caps.editing === 'instruction') return '支持指令修图';
  return '暂不支持底图编辑';
});

watch(
  () => displayShot.value.subjects,
  (subjects) => {
    if (subjects.length === 0) {
      selectedSlotId.value = null;
      return;
    }
    if (!selectedSlotId.value || !subjects.some((item) => item.slotId === selectedSlotId.value)) {
      selectedSlotId.value = subjects[0]!.slotId;
    }
  },
  { immediate: true },
);

watch(
  validCandidates,
  (list) => {
    if (list.length === 0) {
      selectedCandidateRefId.value = '';
      return;
    }
    if (!list.some((item) => item.id === selectedCandidateRefId.value)) {
      selectedCandidateRefId.value = list[list.length - 1]!.id;
    }
  },
  { immediate: true },
);

watch(
  () => props.shot,
  () => {
    draftRefStrengths.value = {};
    draftEditStrength.value = null;
  },
);

function cloneShot(source: ShotSpec): ShotSpec {
  return {
    ...source,
    subjects: source.subjects.map((subject) => ({ ...subject })),
    references: source.references.map((item) => ({ ...item })),
  };
}

function roundCoord(value: number): number {
  const clamped = clampStageCoord(value);
  if (isNaiV45.value) {
    return Number(snapNaiV45Coord(clamped).toFixed(3));
  }
  return Number(clamped.toFixed(3));
}

function emitShot(next: ShotSpec | undefined): void {
  emit('update:shot', next);
}

function updateShot(mutator: (draft: ShotSpec) => void): void {
  const next = cloneShot(displayShot.value);
  mutator(next);
  emitShot(next);
}

function getSubjectCard(subject: ShotSubjectLayout): CharacterCard | undefined {
  return findCharacter(mergedCharacters.value, subject.name, subject.characterId);
}

function getSubjectAvatar(subject: ShotSubjectLayout): string | undefined {
  const card = getSubjectCard(subject);
  return card?.avatarImage || card?.referenceImage;
}

function getSubjectInitial(name: string): string {
  const trimmed = name.trim().replace(/^@/, '');
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : '?';
}

function getSubjectCoords(subject: ShotSubjectLayout): { x: number; y: number } {
  if (dragPreview.value && dragPreview.value.slotId === subject.slotId) {
    return { x: dragPreview.value.x, y: dragPreview.value.y };
  }
  return { x: clampStageCoord(subject.x), y: clampStageCoord(subject.y) };
}

function getTokenStyle(subject: ShotSubjectLayout): Record<string, string> {
  const { x, y } = getSubjectCoords(subject);
  return {
    left: `${(x * 100).toFixed(2)}%`,
    top: `${(y * 100).toFixed(2)}%`,
  };
}

function getGhostStyle(subject: ShotSubjectLayout): Record<string, string> {
  return {
    left: `${(clampStageCoord(subject.x) * 100).toFixed(2)}%`,
    top: `${(clampStageCoord(subject.y) * 100).toFixed(2)}%`,
  };
}

function enableCustomShot(): void {
  emitShot(cloneShot(displayShot.value));
}

function resetAutoShot(): void {
  emitShot(undefined);
}

function handleSwapLeftRight(): void {
  if (displayShot.value.subjects.length === 0) return;
  emitShot(swapShotSubjectsLeftRight(cloneShot(displayShot.value)));
}

function handleInheritPrevious(): void {
  if (!props.previousShot) return;
  const inherited = createDefaultShotSpec(props.characters, {
    previousShot: props.previousShot,
    relation: 'continue',
    useCoords: props.shot?.useCoords ?? props.previousShot.useCoords,
  });
  emitShot(inherited);
}

function setFraming(framing: ShotFraming): void {
  updateShot((next) => {
    next.framing = framing;
  });
}

function setAngle(angle: ShotAngle): void {
  updateShot((next) => {
    next.angle = angle;
  });
}

function setRelation(relation: ShotRelation): void {
  if (!props.shot && props.previousShot && (relation === 'continue' || relation === 'reverse')) {
    emitShot(
      createDefaultShotSpec(props.characters, {
        previousShot: props.previousShot,
        relation,
        useCoords: displayShot.value.useCoords,
      }),
    );
    return;
  }
  updateShot((next) => {
    next.relation = relation;
  });
}

function setUseCoords(value: boolean): void {
  updateShot((next) => {
    next.useCoords = value;
  });
}

function setSelectedDepth(depth: SubjectDepth): void {
  const target = selectedSubject.value;
  if (!target) return;
  updateShot((next) => {
    const item = next.subjects.find((subj) => subj.slotId === target.slotId);
    if (item) item.depth = depth;
  });
}

function setSelectedGaze(gazeTarget: string | undefined): void {
  const target = selectedSubject.value;
  if (!target) return;
  updateShot((next) => {
    const item = next.subjects.find((subj) => subj.slotId === target.slotId);
    if (item) {
      if (gazeTarget) item.gazeTarget = gazeTarget;
      else delete item.gazeTarget;
    }
  });
}

function releasePointerCaptureSafely(pointerId?: number): void {
  const el = capturedTokenEl;
  capturedTokenEl = null;
  if (el && pointerId !== undefined && typeof el.releasePointerCapture === 'function') {
    try {
      if (typeof el.hasPointerCapture !== 'function' || el.hasPointerCapture(pointerId)) {
        el.releasePointerCapture(pointerId);
      }
    } catch {
      // Ignore if pointer capture is already released.
    }
  }
}

function detachDragListeners(): void {
  if (typeof window === 'undefined') return;
  window.removeEventListener('pointermove', handleWindowPointerMove, true);
  window.removeEventListener('pointerup', handleWindowPointerUp, true);
  window.removeEventListener('pointercancel', handleWindowPointerCancel, true);
}

function handleWindowPointerMove(event: PointerEvent): void {
  const current = dragPreview.value;
  if (!current) return;
  if (event.pointerId !== undefined && event.pointerId !== current.pointerId) return;
  const stage = stageRef.value;
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dx = event.clientX - current.startClientX;
  const dy = event.clientY - current.startClientY;
  if (!current.moved && Math.hypot(dx, dy) < 3) return;

  const nx = clampStageCoord((event.clientX - rect.left) / rect.width);
  const ny = clampStageCoord((event.clientY - rect.top) / rect.height);
  dragPreview.value = {
    ...current,
    x: nx,
    y: ny,
    moved: true,
  };
}

function handleWindowPointerUp(event: PointerEvent): void {
  const current = dragPreview.value;
  if (!current) return;
  if (event.pointerId !== undefined && event.pointerId !== current.pointerId) return;
  releasePointerCaptureSafely(current.pointerId);
  detachDragListeners();
  dragPreview.value = null;

  if (!current.moved) return;

  suppressNextStageClick.value = true;
  queueMicrotask(() => {
    suppressNextStageClick.value = false;
  });

  const finalX = roundCoord(current.x);
  const finalY = roundCoord(current.y);
  updateShot((next) => {
    const target = next.subjects.find((subj) => subj.slotId === current.slotId);
    if (target) {
      target.x = finalX;
      target.y = finalY;
    }
  });
}

function handleWindowPointerCancel(event: PointerEvent): void {
  const current = dragPreview.value;
  if (!current) return;
  if (event.pointerId !== undefined && event.pointerId !== current.pointerId) return;
  releasePointerCaptureSafely(current.pointerId);
  detachDragListeners();
  dragPreview.value = null;
}

function handleTokenLostPointerCapture(event: PointerEvent): void {
  const current = dragPreview.value;
  if (!current) return;
  if (event.pointerId !== undefined && event.pointerId !== current.pointerId) return;
  capturedTokenEl = null;
  detachDragListeners();
  dragPreview.value = null;
}

function handleTokenPointerDown(subject: ShotSubjectLayout, event: PointerEvent): void {
  if (event.button !== undefined && event.button !== 0) return;
  if (dragPreview.value !== null) return;
  event.preventDefault();
  event.stopPropagation();

  const pointerId = event.pointerId ?? 0;
  selectedSlotId.value = subject.slotId;
  dragPreview.value = {
    slotId: subject.slotId,
    pointerId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    x: clampStageCoord(subject.x),
    y: clampStageCoord(subject.y),
    moved: false,
  };

  const targetEl = event.currentTarget as HTMLElement | null;
  if (targetEl && event.pointerId !== undefined && typeof targetEl.setPointerCapture === 'function') {
    try {
      targetEl.setPointerCapture(event.pointerId);
      capturedTokenEl = targetEl;
    } catch {
      capturedTokenEl = null;
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', handleWindowPointerMove, true);
    window.addEventListener('pointerup', handleWindowPointerUp, true);
    window.addEventListener('pointercancel', handleWindowPointerCancel, true);
  }
}

function handleTokenClick(subject: ShotSubjectLayout, event: MouseEvent): void {
  event.stopPropagation();
  selectedSlotId.value = subject.slotId;
}

function handleTokenKeydown(subject: ShotSubjectLayout, event: KeyboardEvent): void {
  const step = isNaiV45.value ? 0.2 : 0.05;
  let dx = 0;
  let dy = 0;
  if (event.key === 'ArrowLeft') dx = -step;
  else if (event.key === 'ArrowRight') dx = step;
  else if (event.key === 'ArrowUp') dy = -step;
  else if (event.key === 'ArrowDown') dy = step;
  else return;

  event.preventDefault();
  event.stopPropagation();
  selectedSlotId.value = subject.slotId;
  const fx = roundCoord(subject.x + dx);
  const fy = roundCoord(subject.y + dy);
  updateShot((next) => {
    const target = next.subjects.find((subj) => subj.slotId === subject.slotId);
    if (target) {
      target.x = fx;
      target.y = fy;
    }
  });
}

function handleStageClick(event: MouseEvent): void {
  if (suppressNextStageClick.value) {
    suppressNextStageClick.value = false;
    return;
  }
  const active = selectedSubject.value;
  const stage = stageRef.value;
  if (!active || !stage) return;

  const rect = stage.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const fx = roundCoord((event.clientX - rect.left) / rect.width);
  const fy = roundCoord((event.clientY - rect.top) / rect.height);
  updateShot((next) => {
    const target = next.subjects.find((subj) => subj.slotId === active.slotId);
    if (target) {
      target.x = fx;
      target.y = fy;
    }
  });
}

function attachCharacterReference(card: CharacterCard, path: string): void {
  updateShot((next) => {
    const exists = next.references.some(
      (ref) => ref.role === 'identity' && (ref.characterId === card.id || ref.path === path),
    );
    if (exists) return;
    next.references.push({
      id: `ref-identity-${card.id}`,
      role: 'identity',
      path,
      characterId: card.id,
      strength: 0.7,
      label: card.name,
    });
  });
}

function attachCandidateReference(role: 'base' | 'environment' | 'style'): void {
  const candidate = activeCandidateForRef.value;
  if (!candidate || !isServerImagePath(candidate.path)) return;
  updateShot((next) => {
    if (role === 'base') {
      next.parentCandidateId = candidate.id;
      next.editStrength = next.editStrength ?? 0.65;
      next.references = [
        ...next.references.filter((item) => item.role !== 'base'),
        {
          id: 'ref-base',
          role: 'base',
          path: candidate.path,
          sourceCandidateId: candidate.id,
          required: true,
          label: '修改底图',
        },
      ];
      return;
    }
    const exists = next.references.some((item) => item.role === role && item.path === candidate.path);
    if (exists) return;
    next.references.push({
      id: `ref-${role}-${candidate.id.slice(0, 8)}`,
      role,
      path: candidate.path,
      sourceCandidateId: candidate.id,
      strength: 0.65,
      label: REF_ROLE_LABELS[role],
    });
  });
}

function removeReference(refId: string): void {
  updateShot((next) => {
    const removed = next.references.find((item) => item.id === refId);
    next.references = next.references.filter((item) => item.id !== refId);
    if (removed?.role === 'base' && !next.references.some((item) => item.role === 'base')) {
      delete next.parentCandidateId;
      delete next.editStrength;
    }
  });
}

function getRefStrength(refItem: VisualReference): number {
  return draftRefStrengths.value[refItem.id] ?? refItem.strength ?? 0.7;
}

function onRefStrengthInput(refId: string, event: Event): void {
  const val = Number((event.target as HTMLInputElement).value);
  if (Number.isFinite(val)) {
    draftRefStrengths.value = { ...draftRefStrengths.value, [refId]: val };
  }
}

function onRefStrengthCommit(refId: string, event: Event): void {
  const val = Number((event.target as HTMLInputElement).value);
  if (!Number.isFinite(val)) return;
  const rounded = Number(Math.max(0.05, Math.min(1, val)).toFixed(2));
  updateShot((next) => {
    const target = next.references.find((item) => item.id === refId);
    if (target) target.strength = rounded;
  });
}

const currentEditStrength = computed(
  () => draftEditStrength.value ?? displayShot.value.editStrength ?? 0.65,
);

function onEditStrengthInput(event: Event): void {
  const val = Number((event.target as HTMLInputElement).value);
  if (Number.isFinite(val)) draftEditStrength.value = val;
}

function onEditStrengthCommit(event: Event): void {
  const val = Number((event.target as HTMLInputElement).value);
  if (!Number.isFinite(val)) return;
  const rounded = Number(Math.max(0.1, Math.min(0.95, val)).toFixed(2));
  draftEditStrength.value = null;
  updateShot((next) => {
    next.editStrength = rounded;
  });
}

function updateEditInstruction(value: string): void {
  updateShot((next) => {
    if (value.trim() === '') delete next.editInstruction;
    else next.editInstruction = value;
  });
}

onBeforeUnmount(() => {
  releasePointerCaptureSafely(dragPreview.value?.pointerId);
  detachDragListeners();
  dragPreview.value = null;
});
</script>

<template>
  <div class="ink-director" data-ink-director-stage>
    <!-- Top Summary & Quick Actions Bar -->
    <div class="ink-director-head">
      <div class="ink-director-summary-wrap">
        <span
          class="ink-card-badge"
          :class="{ 'ink-card-badge--accent': isCustomShot }"
        >
          <SvgIcon name="compass" :size="12" />
          <span>{{ isCustomShot ? '导演台已启用' : '自动构图预览' }}</span>
        </span>
        <span class="ink-director-summary" data-ink-director-summary :title="summaryText">
          {{ summaryText }}
        </span>
      </div>

      <div class="ink-director-head-actions">
        <InkButton
          v-if="!isCustomShot"
          variant="secondary"
          size="sm"
          data-ink-director-action="enable"
          @click="enableCustomShot"
        >
          <span>启用导演台</span>
        </InkButton>
        <InkButton
          v-else
          variant="ghost"
          size="sm"
          data-ink-director-action="reset"
          @click="resetAutoShot"
        >
          <span>重置自动构图</span>
        </InkButton>
        <InkButton
          variant="secondary"
          size="sm"
          :disabled="displayShot.subjects.length === 0"
          data-ink-director-action="swap"
          @click="handleSwapLeftRight"
        >
          <SvgIcon name="swap" :size="12" />
          <span>左右互换</span>
        </InkButton>
        <InkButton
          v-if="previousShot"
          variant="secondary"
          size="sm"
          data-ink-director-action="inherit-prev"
          @click="handleInheritPrevious"
        >
          <SvgIcon name="film" :size="12" />
          <span>继承上一镜</span>
        </InkButton>
      </div>
    </div>

    <!-- Real-time Aspect Ratio 2D Director Stage -->
    <div class="ink-director-stage-frame">
      <div
        ref="stageRef"
        class="ink-director-canvas"
        :style="stageStyle"
        data-ink-director-canvas
        @click="handleStageClick"
      >
        <!-- Rule of thirds + optional NAI V4.5 5x5 grid -->
        <svg
          class="ink-director-grid"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line class="ink-director-thirds" x1="33.33" y1="0" x2="33.33" y2="100" />
          <line class="ink-director-thirds" x1="66.67" y1="0" x2="66.67" y2="100" />
          <line class="ink-director-thirds" x1="0" y1="33.33" x2="100" y2="33.33" />
          <line class="ink-director-thirds" x1="0" y1="66.67" x2="100" y2="66.67" />

          <template v-if="isNaiV45">
            <template v-for="gx in NAI_GRID_POINTS" :key="`gx-${gx}`">
              <circle
                v-for="gy in NAI_GRID_POINTS"
                :key="`dot-${gx}-${gy}`"
                class="ink-director-grid-dot"
                :cx="gx"
                :cy="gy"
                r="1.15"
              />
            </template>
          </template>
        </svg>

        <!-- Previous shot translucent ghost silhouettes -->
        <template v-if="showPreviousGhost && previousShot">
          <div
            v-for="ghost in previousShot.subjects"
            :key="`ghost-${ghost.slotId}`"
            class="ink-director-ghost"
            :style="getGhostStyle(ghost)"
            data-ink-director-ghost
            aria-hidden="true"
          >
            <span class="ink-director-ghost-dot" />
            <span class="ink-director-ghost-label">{{ ghost.name }}</span>
          </div>
        </template>

        <!-- Interactive character tokens -->
        <button
          v-for="subject in displayShot.subjects"
          :key="subject.slotId"
          type="button"
          class="ink-director-token"
          :class="{
            'ink-director-token--selected': selectedSubject?.slotId === subject.slotId,
            'ink-director-token--dragging': dragPreview?.slotId === subject.slotId && dragPreview.moved,
            [`ink-director-token--${subject.depth}`]: true,
          }"
          :style="getTokenStyle(subject)"
          :data-ink-director-token="subject.slotId"
          :aria-label="`调整 ${subject.name} 站位`"
          :aria-pressed="selectedSubject?.slotId === subject.slotId ? 'true' : 'false'"
          @pointerdown="handleTokenPointerDown(subject, $event)"
          @lostpointercapture="handleTokenLostPointerCapture"
          @click="handleTokenClick(subject, $event)"
          @keydown="handleTokenKeydown(subject, $event)"
        >
          <span class="ink-director-token-avatar">
            <img
              v-if="getSubjectAvatar(subject)"
              class="ink-director-token-img"
              :src="getSubjectAvatar(subject)"
              :alt="subject.name"
              draggable="false"
            />
            <span v-else class="ink-director-token-initial">{{ getSubjectInitial(subject.name) }}</span>
            <span
              class="ink-director-depth-dot"
              :class="`ink-director-depth-dot--${subject.depth}`"
              :title="
                subject.depth === 'front' ? '前景' : subject.depth === 'back' ? '远景' : '中景'
              "
            />
          </span>
          <span class="ink-director-token-name">{{ subject.name }}</span>
        </button>

        <div v-if="displayShot.subjects.length === 0" class="ink-director-empty">
          当前为空镜（无角色槽位），可调整景别、机位与参考图
        </div>

        <span v-if="isNaiV45" class="ink-director-grid-hint" data-ink-director-grid-hint>
          NAI V4.5 · 5×5 自动吸附
        </span>
      </div>

      <p v-if="displayShot.subjects.length > 0" class="ink-director-stage-tip">
        拖拽角色令牌调整站位；移动端可先点选角色，再轻触画布任意位置放位
      </p>
    </div>

    <!-- Selected Subject Quick Bar (Depth & Gaze) -->
    <div
      v-if="selectedSubject"
      class="ink-director-subject-bar"
      data-ink-director-subject-bar
    >
      <div class="ink-director-subject-head">
        <span class="ink-card-char-name">
          <SvgIcon name="target" :size="12" />
          <span>@{{ selectedSubject.name }}</span>
        </span>
        <span class="ink-director-coord-readout" data-ink-director-coord>
          X {{ getSubjectCoords(selectedSubject).x.toFixed(2) }} · Y
          {{ getSubjectCoords(selectedSubject).y.toFixed(2) }}
        </span>
      </div>

      <div class="ink-director-subject-controls">
        <div class="ink-director-control-row">
          <span class="ink-director-control-label">景深</span>
          <div class="ink-director-pills" role="group" aria-label="角色景深">
            <button
              v-for="opt in DEPTH_OPTIONS"
              :key="opt.value"
              type="button"
              class="ink-director-pill"
              :class="{ 'ink-director-pill--active': selectedSubject.depth === opt.value }"
              :data-ink-depth="opt.value"
              :aria-pressed="selectedSubject.depth === opt.value ? 'true' : 'false'"
              @click="setSelectedDepth(opt.value)"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="ink-director-control-row">
          <span class="ink-director-control-label">视线</span>
          <div class="ink-director-pills" role="group" aria-label="角色视线方向">
            <button
              type="button"
              class="ink-director-pill"
              :class="{ 'ink-director-pill--active': !selectedSubject.gazeTarget }"
              data-ink-gaze="auto"
              @click="setSelectedGaze(undefined)"
            >
              自动
            </button>
            <button
              type="button"
              class="ink-director-pill"
              :class="{ 'ink-director-pill--active': selectedSubject.gazeTarget === 'viewer' }"
              data-ink-gaze="viewer"
              @click="setSelectedGaze('viewer')"
            >
              看镜头
            </button>
            <button
              type="button"
              class="ink-director-pill"
              :class="{ 'ink-director-pill--active': selectedSubject.gazeTarget === 'left' }"
              data-ink-gaze="left"
              @click="setSelectedGaze('left')"
            >
              向左
            </button>
            <button
              type="button"
              class="ink-director-pill"
              :class="{ 'ink-director-pill--active': selectedSubject.gazeTarget === 'right' }"
              data-ink-gaze="right"
              @click="setSelectedGaze('right')"
            >
              向右
            </button>
            <button
              v-for="other in otherSubjects"
              :key="other.slotId"
              type="button"
              class="ink-director-pill"
              :class="{ 'ink-director-pill--active': selectedSubject.gazeTarget === other.slotId }"
              :data-ink-gaze="other.slotId"
              @click="setSelectedGaze(other.slotId)"
            >
              看向 {{ other.name }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Compact Framing / Angle / Relation / Coords Controls -->
    <div class="ink-director-controls">
      <div class="ink-director-control-row">
        <span class="ink-director-control-label">景别</span>
        <div class="ink-director-pills" role="group" aria-label="景别">
          <button
            v-for="opt in FRAMING_OPTIONS"
            :key="opt.value"
            type="button"
            class="ink-director-pill"
            :class="{ 'ink-director-pill--active': displayShot.framing === opt.value }"
            :data-ink-framing="opt.value"
            :aria-pressed="displayShot.framing === opt.value ? 'true' : 'false'"
            @click="setFraming(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="ink-director-control-row">
        <span class="ink-director-control-label">机位</span>
        <div class="ink-director-pills" role="group" aria-label="机位">
          <button
            v-for="opt in ANGLE_OPTIONS"
            :key="opt.value"
            type="button"
            class="ink-director-pill"
            :class="{ 'ink-director-pill--active': displayShot.angle === opt.value }"
            :data-ink-angle="opt.value"
            :aria-pressed="displayShot.angle === opt.value ? 'true' : 'false'"
            @click="setAngle(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="ink-director-control-row">
        <span class="ink-director-control-label">镜头关系</span>
        <div class="ink-director-pills" role="group" aria-label="镜头关系">
          <button
            v-for="opt in RELATION_OPTIONS"
            :key="opt.value"
            type="button"
            class="ink-director-pill"
            :class="{ 'ink-director-pill--active': displayShot.relation === opt.value }"
            :data-ink-relation="opt.value"
            :aria-pressed="displayShot.relation === opt.value ? 'true' : 'false'"
            @click="setRelation(opt.value)"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <div class="ink-director-coords-row">
        <InkSwitch
          :model-value="displayShot.useCoords"
          label="使用原生坐标站位"
          description="按舞台坐标定位角色"
          @update:model-value="setUseCoords"
        />
      </div>
    </div>

    <!-- Visual References & Edit Controls -->
    <div class="ink-director-refs" data-ink-director-refs>
      <div class="ink-director-refs-head">
        <span class="ink-field-label">视觉参考图（{{ displayShot.references.length }}）</span>
        <div class="ink-director-refs-quick">
          <button
            v-for="entry in attachableCharacterRefs"
            :key="entry.card.id"
            type="button"
            class="ink-director-ref-add"
            data-ink-director-action="attach-char-ref"
            @click="attachCharacterReference(entry.card, entry.path)"
          >
            <SvgIcon name="plus" :size="11" />
            <span>@{{ entry.card.name }} 角色参考</span>
          </button>
        </div>
      </div>

      <!-- Quick Attach From Existing Candidates -->
      <div v-if="validCandidates.length > 0" class="ink-director-cand-attach">
        <div v-if="validCandidates.length > 1" class="ink-director-cand-picks">
          <span class="ink-director-control-label">本标注候选</span>
          <button
            v-for="(cand, idx) in validCandidates"
            :key="cand.id"
            type="button"
            class="ink-director-pill"
            :class="{ 'ink-director-pill--active': activeCandidateForRef?.id === cand.id }"
            @click="selectedCandidateRefId = cand.id"
          >
            #{{ idx + 1 }}
          </button>
        </div>
        <div class="ink-director-cand-actions">
          <button
            type="button"
            class="ink-director-ref-add"
            data-ink-director-action="attach-base"
            @click="attachCandidateReference('base')"
          >
            <SvgIcon name="wand" :size="11" />
            <span>挂为修改底图</span>
          </button>
          <button
            type="button"
            class="ink-director-ref-add"
            data-ink-director-action="attach-env"
            @click="attachCandidateReference('environment')"
          >
            <SvgIcon name="image" :size="11" />
            <span>挂为环境参考</span>
          </button>
          <button
            type="button"
            class="ink-director-ref-add"
            data-ink-director-action="attach-style"
            @click="attachCandidateReference('style')"
          >
            <SvgIcon name="palette" :size="11" />
            <span>挂为画风参考</span>
          </button>
        </div>
      </div>

      <!-- Mounted Reference Items -->
      <div v-if="displayShot.references.length > 0" class="ink-director-ref-list">
        <div
          v-for="item in displayShot.references"
          :key="item.id"
          class="ink-director-ref-item"
          :data-ink-director-ref="item.role"
        >
          <img class="ink-director-ref-thumb" :src="item.path" :alt="item.label || item.role" />
          <div class="ink-director-ref-meta">
            <div class="ink-director-ref-title-row">
              <span class="ink-card-badge ink-card-badge--accent">
                {{ REF_ROLE_LABELS[item.role] || item.role }}
              </span>
              <span class="ink-director-ref-label" :title="item.path">
                {{ item.label || item.path.split('/').pop() }}
              </span>
            </div>
            <div v-if="item.role !== 'base' && item.role !== 'mask'" class="ink-director-slider-row">
              <span class="ink-director-slider-label">强度</span>
              <input
                type="range"
                class="ink-range"
                min="0.1"
                max="1"
                step="0.05"
                :value="getRefStrength(item)"
                :aria-label="`${item.label || REF_ROLE_LABELS[item.role]}强度`"
                @input="onRefStrengthInput(item.id, $event)"
                @change="onRefStrengthCommit(item.id, $event)"
              />
              <span class="ink-director-slider-val">{{ getRefStrength(item).toFixed(2) }}</span>
            </div>
          </div>
          <button
            type="button"
            class="ink-director-ref-remove"
            title="移除参考图"
            aria-label="移除参考图"
            data-ink-director-action="remove-ref"
            @click="removeReference(item.id)"
          >
            <SvgIcon name="close" :size="13" />
          </button>
        </div>
      </div>

      <!-- Base Image Edit Strength & Instruction -->
      <div
        v-if="hasBaseReference || Boolean(displayShot.editInstruction)"
        class="ink-director-edit-box"
        data-ink-director-edit-box
      >
        <div v-if="hasBaseReference" class="ink-director-slider-row">
          <span class="ink-director-slider-label">重绘强度</span>
          <input
            type="range"
            class="ink-range"
            min="0.1"
            max="0.95"
            step="0.05"
            :value="currentEditStrength"
            aria-label="底图重绘强度"
            @input="onEditStrengthInput"
            @change="onEditStrengthCommit"
          />
          <span class="ink-director-slider-val">{{ currentEditStrength.toFixed(2) }}</span>
        </div>

        <InkInput
          size="sm"
          label="局部修改指令"
          placeholder="例如：保持背景与构图不变，仅将外套换为深蓝雨衣…"
          :model-value="displayShot.editInstruction ?? ''"
          @update:model-value="updateEditInstruction"
        />
      </div>
    </div>

    <!-- Honest Backend Capabilities Strip -->
    <div v-if="capabilities" class="ink-director-caps" data-ink-director-caps>
      <div class="ink-director-caps-pills">
        <span class="ink-director-cap-pill">{{ spatialCapabilityLabel }}</span>
        <span class="ink-director-cap-pill">
          {{
            capabilities.imageInputs
              ? `参考图上限 ${capabilities.maxReferences} 张`
              : '当前连接不支持参考图'
          }}
        </span>
        <span class="ink-director-cap-pill">{{ editingCapabilityLabel }}</span>
      </div>

      <p
        v-for="(note, idx) in capabilities.notes"
        :key="`cap-note-${idx}`"
        class="ink-director-cap-note"
      >
        <SvgIcon name="info" :size="12" />
        <span>{{ note }}</span>
      </p>

      <p
        v-if="centerResolution.overflowCharacters.length > 0"
        class="ink-director-cap-warn"
        data-ink-director-overflow
      >
        <SvgIcon name="alert" :size="12" />
        <span>
          超出模型角色分栏上限，以下角色将不参与独立坐标：{{
            centerResolution.overflowCharacters.join('、')
          }}
        </span>
      </p>
    </div>
  </div>
</template>
