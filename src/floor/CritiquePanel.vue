<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type {
  CritiqueFinding,
  CritiqueStatus,
  ImageCandidate,
  SentenceAnnotation,
  VisualCritique,
} from '../core/types';
import {
  buildCritiquePredicates,
  buildSurgicalRepairPlan,
  computeCritiqueMetrics,
} from '../core/critique';
import { InkButton, SvgIcon } from '../ui/components';

const props = withDefaults(
  defineProps<{
    annotation: SentenceAnnotation;
    candidate: ImageCandidate;
    busy?: boolean;
  }>(),
  {
    busy: false,
  },
);

const emit = defineEmits<{
  'run-vision': [];
  'save-manual': [findings: CritiqueFinding[]];
  'apply-repair': [options: { useBaseImage: boolean }];
  'save-and-apply-repair': [findings: CritiqueFinding[], options: { useBaseImage: boolean }];
}>();

const CATEGORY_LABELS: Record<string, string> = {
  subject: '主体',
  wardrobe: '服装',
  hair: '发型',
  condition: '状态',
  held_item: '持有物',
  location: '地点',
  time_of_day: '时间',
  weather: '天气',
  lighting: '光线',
  atmosphere: '氛围',
  prop: '道具',
  action: '动作',
  object: '客体',
  state: '状态',
  setting: '环境',
  dynamic: '动态',
  quote: '原句',
};

const STATUS_OPTIONS: ReadonlyArray<{ value: CritiqueStatus; label: string }> = [
  { value: 'pass', label: '符合' },
  { value: 'fail', label: '穿帮' },
  { value: 'not_visible', label: '不可见' },
  { value: 'uncertain', label: '待定' },
];

interface DraftCritiqueRow {
  predicateId: string;
  factId?: string;
  category: string;
  predicate: string;
  weight: number;
  status: CritiqueStatus;
  observation: string;
  repairMode?: 'prompt' | 'edit' | 'inpaint';
  repairHint?: string;
}

interface PendingManualSave {
  candidateId: string;
  baselineSignature: string;
  baselineCreatedAt: number;
  findingsSignature: string;
  wasDirty: boolean;
  editedSinceSubmit: boolean;
  pendingCount: number;
  optimisticSignature?: string;
  optimisticCreatedAt?: number;
  rollbackSignatures: Set<string>;
}

const draftRows = ref<DraftCritiqueRow[]>([]);
const isDirty = ref(false);
let initialized = false;
let trackedCandidateId = '';
let lastAcceptedSignature = '';
let lastAcceptedCreatedAt = 0;
let pendingManualSave: PendingManualSave | null = null;

function findingsContentSignature(
  findings: ReadonlyArray<
    Pick<CritiqueFinding, 'predicateId' | 'status' | 'observation' | 'repairMode' | 'repairHint'>
  >,
): string {
  return JSON.stringify(
    findings
      .map((finding) => [
        finding.predicateId,
        finding.status,
        finding.observation.trim(),
        finding.repairMode ?? '',
        finding.repairHint ?? '',
      ])
      .sort((a, b) => a[0]!.localeCompare(b[0]!)),
  );
}

const predicates = computed(() =>
  buildCritiquePredicates(props.annotation, { candidateId: props.candidate.id }),
);

const savedCritiqueSignature = computed(() => {
  const critique = props.candidate.critique;
  if (!critique) return '';
  return JSON.stringify([
    critique.candidateId,
    critique.createdAt,
    critique.source,
    critique.findings.map((finding) => [
      finding.predicateId,
      finding.status,
      finding.observation,
      finding.repairMode ?? '',
      finding.repairHint ?? '',
    ]),
  ]);
});

const predicateListSignature = computed(() =>
  predicates.value.map((pred) => `${pred.id}:${pred.predicate}:${pred.weight}`).join('|'),
);

function buildRowsFromSource(preserveLocalEdits: boolean): DraftCritiqueRow[] {
  const existingSaved = new Map<string, CritiqueFinding>(
    (props.candidate.critique?.findings ?? []).map((finding) => [finding.predicateId, finding]),
  );
  const existingLocal = preserveLocalEdits
    ? new Map<string, DraftCritiqueRow>(draftRows.value.map((row) => [row.predicateId, row]))
    : null;

  const rows: DraftCritiqueRow[] = predicates.value.map((pred) => {
    const local = existingLocal?.get(pred.id);
    const saved = existingSaved.get(pred.id);
    return {
      predicateId: pred.id,
      factId: pred.factId,
      category: pred.category,
      predicate: pred.predicate,
      weight: pred.weight,
      status: local?.status ?? saved?.status ?? 'uncertain',
      observation: local?.observation ?? saved?.observation ?? '',
      repairMode: local?.repairMode ?? saved?.repairMode,
      repairHint: local?.repairHint ?? saved?.repairHint,
    };
  });

  // Preserve any historical finding whose deterministic predicateId is no longer in the rebuilt list
  const seen = new Set(rows.map((row) => row.predicateId));
  for (const finding of props.candidate.critique?.findings ?? []) {
    if (seen.has(finding.predicateId)) continue;
    const local = existingLocal?.get(finding.predicateId);
    seen.add(finding.predicateId);
    rows.push({
      predicateId: finding.predicateId,
      factId: finding.factId,
      category: finding.category,
      predicate: finding.predicate,
      weight: finding.weight,
      status: local?.status ?? finding.status,
      observation: local?.observation ?? finding.observation,
      repairMode: local?.repairMode ?? finding.repairMode,
      repairHint: local?.repairHint ?? finding.repairHint,
    });
  }

  return rows;
}

function syncDraftFromProps(): void {
  draftRows.value = buildRowsFromSource(false);
  isDirty.value = false;
}

watch(
  [() => props.candidate.id, savedCritiqueSignature],
  ([nextCandidateId, nextSig]) => {
    const nextCritique = props.candidate.critique;
    const nextCreatedAt = nextCritique?.createdAt ?? 0;

    // 1. Initial mount or switching to a different candidate resets local draft cleanly
    if (!initialized || nextCandidateId !== trackedCandidateId) {
      initialized = true;
      trackedCandidateId = nextCandidateId;
      lastAcceptedSignature = nextSig;
      lastAcceptedCreatedAt = nextCreatedAt;
      pendingManualSave = null;
      syncDraftFromProps();
      return;
    }

    // 2. Rollback of an optimistic manual save -> preserve unsaved edits and restore dirty state
    if (
      pendingManualSave &&
      pendingManualSave.candidateId === nextCandidateId &&
      pendingManualSave.optimisticSignature !== undefined &&
      lastAcceptedSignature === pendingManualSave.optimisticSignature
    ) {
      const rolledBack =
        !nextCritique ||
        nextSig === pendingManualSave.baselineSignature ||
        nextCreatedAt < pendingManualSave.optimisticCreatedAt! ||
        (pendingManualSave.rollbackSignatures.has(nextSig) &&
          findingsContentSignature(nextCritique.findings) !==
            pendingManualSave.findingsSignature);

      if (rolledBack) {
        const shouldStayDirty = isDirty.value || pendingManualSave.wasDirty;
        lastAcceptedSignature = nextSig;
        lastAcceptedCreatedAt = nextCreatedAt;
        pendingManualSave.pendingCount = Math.max(0, pendingManualSave.pendingCount - 1);
        if (pendingManualSave.pendingCount > 0) {
          pendingManualSave.wasDirty = shouldStayDirty;
          pendingManualSave.optimisticSignature = undefined;
          pendingManualSave.optimisticCreatedAt = undefined;
        } else {
          pendingManualSave = null;
        }
        if (shouldStayDirty) {
          isDirty.value = true;
          return;
        }
        syncDraftFromProps();
        return;
      }
    }

    // 3. Optimistic or persisted echo matching our submitted manual save
    if (
      pendingManualSave &&
      pendingManualSave.candidateId === nextCandidateId &&
      (pendingManualSave.optimisticSignature === undefined ||
        pendingManualSave.pendingCount > 1) &&
      nextCritique &&
      nextCritique.source === 'manual' &&
      nextCreatedAt >= pendingManualSave.baselineCreatedAt &&
      nextSig !== pendingManualSave.baselineSignature &&
      (!pendingManualSave.editedSinceSubmit ||
        findingsContentSignature(nextCritique.findings) === pendingManualSave.findingsSignature)
    ) {
      if (pendingManualSave.optimisticSignature !== undefined) {
        pendingManualSave.rollbackSignatures.add(pendingManualSave.optimisticSignature);
        pendingManualSave.pendingCount = Math.max(1, pendingManualSave.pendingCount - 1);
      }
      pendingManualSave.optimisticSignature = nextSig;
      pendingManualSave.optimisticCreatedAt = nextCreatedAt;
      lastAcceptedSignature = nextSig;
      lastAcceptedCreatedAt = nextCreatedAt;
      if (pendingManualSave.editedSinceSubmit) {
        return;
      }
      syncDraftFromProps();
      return;
    }

    // 4. While local edits are dirty, ignore rollback-to-empty or stale/older signatures
    if (isDirty.value) {
      const isStrictlyNewerSaved =
        Boolean(nextCritique) &&
        nextSig !== lastAcceptedSignature &&
        (nextCreatedAt > lastAcceptedCreatedAt ||
          (nextCreatedAt === lastAcceptedCreatedAt && nextSig !== '' && lastAcceptedSignature === ''));

      if (!isStrictlyNewerSaved) {
        lastAcceptedSignature = nextSig;
        lastAcceptedCreatedAt = nextCreatedAt;
        if (
          pendingManualSave &&
          pendingManualSave.candidateId === nextCandidateId &&
          pendingManualSave.optimisticSignature === undefined
        ) {
          pendingManualSave.baselineSignature = nextSig;
          pendingManualSave.baselineCreatedAt = nextCreatedAt;
          pendingManualSave.rollbackSignatures.add(nextSig);
        }
        return;
      }
    }

    // 5. Strictly newer persisted critique (e.g. AI vision or external save), or clean rollback
    pendingManualSave = null;
    lastAcceptedSignature = nextSig;
    lastAcceptedCreatedAt = nextCreatedAt;
    syncDraftFromProps();
  },
  { immediate: true },
);

watch(
  () => props.busy,
  (nextBusy, prevBusy) => {
    if (
      !prevBusy ||
      nextBusy ||
      !pendingManualSave ||
      pendingManualSave.candidateId !== props.candidate.id
    ) {
      return;
    }
    if (
      pendingManualSave.optimisticSignature === undefined ||
      (lastAcceptedSignature === pendingManualSave.optimisticSignature &&
        !pendingManualSave.editedSinceSubmit)
    ) {
      pendingManualSave = null;
    }
  },
);

watch(predicateListSignature, () => {
  draftRows.value = buildRowsFromSource(isDirty.value);
});

function buildFindingsPayload(): CritiqueFinding[] {
  return draftRows.value.map((row) => ({
    id: `${props.candidate.id}:${row.predicateId}`,
    predicateId: row.predicateId,
    ...(row.factId ? { factId: row.factId } : {}),
    category: row.category,
    predicate: row.predicate,
    weight: row.weight,
    status: row.status,
    observation: row.observation.trim(),
    source: 'manual',
    ...(row.status === 'fail' && row.repairMode ? { repairMode: row.repairMode } : {}),
    ...(row.status === 'fail' && row.repairHint ? { repairHint: row.repairHint } : {}),
  }));
}

const metricsDisplay = computed(() => {
  if (props.candidate.critique && !isDirty.value) {
    return {
      passRate: props.candidate.critique.passRate,
      coverageRate: props.candidate.critique.coverageRate,
      sourceLabel: props.candidate.critique.source === 'vision' ? 'AI 视觉质检' : '人工核查',
      isPreview: false,
    };
  }
  const hasAnyMarked = draftRows.value.some((row) => row.status !== 'uncertain');
  if (!hasAnyMarked && !props.candidate.critique) return null;
  const computedMetrics = computeCritiqueMetrics(draftRows.value);
  return {
    passRate: computedMetrics.passRate,
    coverageRate: computedMetrics.coverageRate,
    sourceLabel: '人工核查（待保存）',
    isPreview: true,
  };
});

const passPercent = computed(() =>
  metricsDisplay.value ? Math.round(metricsDisplay.value.passRate * 100) : 0,
);
const coveragePercent = computed(() =>
  metricsDisplay.value ? Math.round(metricsDisplay.value.coverageRate * 100) : 0,
);

const failedCount = computed(
  () => draftRows.value.filter((row) => row.status === 'fail').length,
);

const repairPreview = computed(() => {
  if (failedCount.value === 0) return null;
  const effectiveCritique: VisualCritique =
    props.candidate.critique && !isDirty.value
      ? props.candidate.critique
      : {
          candidateId: props.candidate.id,
          createdAt: Date.now(),
          source: 'manual',
          findings: buildFindingsPayload(),
          ...computeCritiqueMetrics(draftRows.value),
        };
  return buildSurgicalRepairPlan(props.annotation, effectiveCritique, {
    candidateId: props.candidate.id,
  });
});

function formatCategory(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}

function markLocalDirty(): void {
  isDirty.value = true;
  if (pendingManualSave && pendingManualSave.candidateId === props.candidate.id) {
    pendingManualSave.editedSinceSubmit = true;
  }
}

function beginPendingManualSave(findings: CritiqueFinding[]): void {
  const nextFindingsSignature = findingsContentSignature(findings);
  if (pendingManualSave && pendingManualSave.candidateId === props.candidate.id) {
    pendingManualSave.findingsSignature = nextFindingsSignature;
    pendingManualSave.wasDirty = pendingManualSave.wasDirty || isDirty.value;
    pendingManualSave.editedSinceSubmit = false;
    pendingManualSave.pendingCount += 1;
    return;
  }
  pendingManualSave = {
    candidateId: props.candidate.id,
    baselineSignature: lastAcceptedSignature,
    baselineCreatedAt: lastAcceptedCreatedAt,
    findingsSignature: nextFindingsSignature,
    wasDirty: isDirty.value,
    editedSinceSubmit: false,
    pendingCount: 1,
    rollbackSignatures: new Set([lastAcceptedSignature]),
  };
}

function setRowStatus(predicateId: string, status: CritiqueStatus): void {
  const row = draftRows.value.find((item) => item.predicateId === predicateId);
  if (!row || row.status === status) return;
  row.status = status;
  markLocalDirty();
}

function setRowObservation(predicateId: string, event: Event): void {
  const row = draftRows.value.find((item) => item.predicateId === predicateId);
  if (!row) return;
  const nextValue = (event.target as HTMLInputElement).value;
  if (row.observation === nextValue) return;
  row.observation = nextValue;
  markLocalDirty();
}

function handleRunVision(): void {
  if (props.busy) return;
  emit('run-vision');
}

function handleSaveManual(): void {
  if (props.busy) return;
  const payload = buildFindingsPayload();
  beginPendingManualSave(payload);
  emit('save-manual', payload);
}

function handleApplyRepair(useBaseImage: boolean): void {
  if (props.busy) return;
  if (
    isDirty.value ||
    !props.candidate.critique ||
    (pendingManualSave !== null && pendingManualSave.candidateId === props.candidate.id)
  ) {
    const payload = buildFindingsPayload();
    beginPendingManualSave(payload);
    emit('save-and-apply-repair', payload, { useBaseImage });
    return;
  }
  emit('apply-repair', { useBaseImage });
}
</script>

<template>
  <div class="ink-critique" data-ink-critique-panel>
    <!-- Dual Metrics Header -->
    <div v-if="metricsDisplay" class="ink-critique-metrics" data-ink-critique-metrics>
      <div class="ink-critique-metrics-head">
        <span class="ink-critique-metrics-title">
          <SvgIcon name="shield-check" :size="14" />
          <span>剧情事实视觉质检</span>
        </span>
        <span
          class="ink-card-badge"
          :class="{ 'ink-card-badge--accent': !metricsDisplay.isPreview }"
          data-ink-critique-source
        >
          {{ metricsDisplay.sourceLabel }}
        </span>
      </div>

      <div class="ink-critique-bars">
        <div class="ink-critique-bar-row">
          <div class="ink-critique-bar-meta">
            <span>关键事实符合率</span>
            <span class="ink-critique-bar-pct" data-ink-critique-pass-rate>
              {{ passPercent }}%
            </span>
          </div>
          <div class="ink-critique-track" aria-hidden="true">
            <div
              class="ink-critique-fill ink-critique-fill--pass"
              :style="{ width: `${passPercent}%` }"
            />
          </div>
        </div>

        <div class="ink-critique-bar-row">
          <div class="ink-critique-bar-meta">
            <span>可判断覆盖率</span>
            <span class="ink-critique-bar-pct" data-ink-critique-coverage-rate>
              {{ coveragePercent }}%
            </span>
          </div>
          <div class="ink-critique-track" aria-hidden="true">
            <div
              class="ink-critique-fill ink-critique-fill--coverage"
              :style="{ width: `${coveragePercent}%` }"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-else class="ink-critique-intro">
      <SvgIcon name="shield-check" :size="14" />
      <span>零成本核查画面是否贴合剧情事实，也可调用视觉模型自动判定（不回写账本）。</span>
    </div>

    <!-- Action Bar (Save Manual & Run AI Vision Critique) -->
    <div class="ink-critique-toolbar">
      <InkButton
        variant="secondary"
        size="sm"
        :disabled="draftRows.length === 0 || busy"
        data-ink-action="save-manual-critique"
        @click="handleSaveManual"
      >
        <SvgIcon name="check" :size="13" />
        <span>{{ isDirty ? '保存核查 *' : '保存核查' }}</span>
      </InkButton>
      <InkButton
        variant="primary"
        size="sm"
        :loading="busy"
        :disabled="busy || draftRows.length === 0"
        data-ink-action="run-vision-critique"
        @click="handleRunVision"
      >
        <SvgIcon name="sparkles" :size="13" />
        <span>{{ busy ? '视觉质检中…' : 'AI 视觉质检' }}</span>
      </InkButton>
    </div>

    <!-- Atomic Predicates Checklist -->
    <div v-if="draftRows.length > 0" class="ink-critique-list" data-ink-critique-list>
      <div
        v-for="row in draftRows"
        :key="row.predicateId"
        class="ink-critique-item"
        :class="`ink-critique-item--${row.status}`"
        :data-ink-critique-item="row.predicateId"
      >
        <div class="ink-critique-item-top">
          <div class="ink-critique-item-text">
            <span class="ink-critique-cat">{{ formatCategory(row.category) }}</span>
            <span class="ink-critique-predicate">{{ row.predicate }}</span>
          </div>

          <div class="ink-critique-statuses" role="group" :aria-label="`核查：${row.predicate}`">
            <button
              v-for="opt in STATUS_OPTIONS"
              :key="opt.value"
              type="button"
              class="ink-critique-status-btn"
              :class="{
                'ink-critique-status-btn--active': row.status === opt.value,
                [`ink-critique-status-btn--${opt.value}`]: row.status === opt.value,
              }"
              :data-ink-critique-status="opt.value"
              :aria-pressed="row.status === opt.value ? 'true' : 'false'"
              @click="setRowStatus(row.predicateId, opt.value)"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <input
          type="text"
          class="ink-critique-obs"
          :value="row.observation"
          placeholder="可选：填写画面观察备注（如实际穿着或遗漏细节）…"
          :aria-label="`${row.predicate} 的观察备注`"
          @input="setRowObservation(row.predicateId, $event)"
        />
      </div>
    </div>

    <p v-else class="ink-critique-empty">当前标注暂无可核查的原子视觉命题。</p>

    <!-- One-Click Surgical Repair Strip (Only when >= 1 fail) -->
    <div v-if="repairPreview" class="ink-critique-repair" data-ink-critique-repair>
      <div class="ink-critique-repair-head">
        <SvgIcon name="wand" :size="14" class="ink-critique-repair-icon" />
        <div class="ink-critique-repair-text">
          <span class="ink-critique-repair-title">定向修复方案（仅写入草稿，不自动扣费）</span>
          <p class="ink-critique-repair-summary" data-ink-critique-repair-summary>
            {{ repairPreview.summary }}
          </p>
        </div>
      </div>

      <div class="ink-critique-repair-actions">
        <InkButton
          variant="secondary"
          size="sm"
          :disabled="busy"
          data-ink-action="apply-repair-prompt"
          @click="handleApplyRepair(false)"
        >
          <span>仅修正提示词草稿</span>
        </InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :disabled="busy"
          data-ink-action="apply-repair-edit"
          @click="handleApplyRepair(true)"
        >
          <SvgIcon name="wand" :size="13" />
          <span>基于此图定向修改</span>
        </InkButton>
      </div>
    </div>
  </div>
</template>
