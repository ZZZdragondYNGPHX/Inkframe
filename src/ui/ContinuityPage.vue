<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, toRaw, watch } from 'vue';
import { resolveEffectiveCharacters } from '../core/charExpand';
import {
  createEmptyVisualState,
  normalizeCharacterEntityId,
  normalizeObjectEntityId,
} from '../core/continuity';
import { cleanMessageText } from '../core/textCleaner';
import type {
  AnnotationImpact,
  VisualEvent,
  VisualEventOperation,
  VisualFact,
  VisualFactCategory,
  VisualState,
} from '../core/types';
import { getChatId, tryGetStContext } from '../st/context';
import { getMessageBucket, getMessageInkframe, getSwipeId } from '../st/storage';
import type { STMessage } from '../st/types';
import {
  addManualContinuityEvent,
  branchImpacts,
  getVisualStateForMessage,
  isContinuityEnabled,
  onFloorRefresh,
  refreshBranchImpacts,
  removeManualContinuityEvent,
  type MessageTargetGuard,
} from '../state/pipeline';
import { activeChatIdRef, chatSettings, settings } from '../state/settings';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkSubPage,
  SvgIcon,
  useConfirm,
  useToast,
  type InkSelectOption,
} from './components';
import { jumpToChatMessage } from './studioState';
import { closeSettings } from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

const revision = ref(0);
const editorOpen = ref(false);
const submitting = ref(false);
const busyFactKey = ref<string | null>(null);
const manualListOpen = ref(false);

type EntityKind = 'scene' | 'char' | 'obj';
type EditableOperation = Exclude<VisualEventOperation, 'leave_scene'>;

const CATEGORY_LABELS: Record<VisualFactCategory, string> = {
  wardrobe: '服装',
  hair: '发型',
  condition: '湿润 / 战损 / 状态',
  held_item: '持有物',
  location: '地点',
  time_of_day: '时间',
  weather: '天气',
  lighting: '光线',
  atmosphere: '氛围',
  prop: '道具',
};

const OPERATION_OPTIONS: ReadonlyArray<{ value: EditableOperation; label: string }> = [
  { value: 'set', label: '设定' },
  { value: 'clear', label: '显式清除' },
  { value: 'transfer', label: '转移道具' },
  { value: 'enter_scene', label: '切换场景' },
];

const ENTITY_OPTIONS: ReadonlyArray<{ value: EntityKind; label: string }> = [
  { value: 'scene', label: '场景' },
  { value: 'char', label: '角色' },
  { value: 'obj', label: '道具' },
];

const CATEGORIES_BY_ENTITY: Record<EntityKind, readonly VisualFactCategory[]> = {
  scene: ['location', 'time_of_day', 'weather', 'lighting', 'atmosphere'],
  char: ['wardrobe', 'hair', 'condition', 'held_item'],
  obj: ['prop', 'held_item'],
};

const TRANSFER_CATEGORIES: readonly VisualFactCategory[] = ['held_item', 'prop'];

interface BoundFloorTarget {
  chatId: string;
  messageId: number;
  swipeId: string;
  messageRef: STMessage;
  messageUid?: string;
  swipeUid?: string;
}

const editorTarget = ref<BoundFloorTarget | null>(null);

const form = reactive<{
  messageId: number;
  operation: EditableOperation;
  entityKind: EntityKind;
  entityName: string;
  targetName: string;
  category: VisualFactCategory;
  field: string;
  value: string;
  evidenceQuote: string;
}>({
  messageId: 0,
  operation: 'set',
  entityKind: 'char',
  entityName: '',
  targetName: '',
  category: 'wardrobe',
  field: 'wardrobe',
  value: '',
  evidenceQuote: '',
});

let detachRefresh: (() => void) | null = null;
let editorSessionToken = 0;

onMounted(() => {
  if (tryGetStContext()?.chat) {
    refreshBranchImpacts();
  }
  revision.value += 1;
  detachRefresh = onFloorRefresh(() => {
    revision.value += 1;
  });
});

onBeforeUnmount(() => {
  editorSessionToken += 1;
  detachRefresh?.();
  detachRefresh = null;
});

function captureFloorTarget(messageId: number): BoundFloorTarget | null {
  const ctx = tryGetStContext();
  if (!ctx) return null;
  const msg = ctx.chat?.[messageId];
  if (!msg || msg.is_system || typeof msg.mes !== 'string') return null;
  const rawMsg = toRaw(msg);
  const swipeId = getSwipeId(rawMsg);
  return {
    chatId: getChatId(ctx),
    messageId,
    swipeId,
    messageRef: rawMsg,
    messageUid: getMessageInkframe(rawMsg)?.messageUid,
    swipeUid: getMessageBucket(rawMsg, swipeId)?.swipeUid,
  };
}

function buildTargetGuard(target: BoundFloorTarget): MessageTargetGuard {
  return {
    chatId: target.chatId,
    messageRef: target.messageRef,
    messageUid: target.messageUid,
    swipeUid: target.swipeUid,
  };
}

function isSameActiveChat(expectedChatId: string): boolean {
  const ctx = tryGetStContext();
  if (!ctx) return false;
  if (getChatId(ctx) !== expectedChatId) return false;
  if (activeChatIdRef.value && activeChatIdRef.value !== expectedChatId) return false;
  return true;
}

function resetFormState(): void {
  editorSessionToken += 1;
  submitting.value = false;
  editorOpen.value = false;
  editorTarget.value = null;
  form.messageId = lastFloorId.value >= 0 ? lastFloorId.value : 0;
  form.operation = 'set';
  form.entityKind = 'char';
  form.entityName = '';
  form.targetName = '';
  form.category = 'wardrobe';
  form.field = 'wardrobe';
  form.value = '';
  form.evidenceQuote = '';
}

watch(activeChatIdRef, () => {
  resetFormState();
  manualListOpen.value = false;
  revision.value += 1;
});

watch(
  [
    () => chatSettings.continuityOverride,
    () => settings.continuityEnabled,
  ],
  () => {
    revision.value += 1;
  },
);

const continuityActive = computed(() => {
  void revision.value;
  return isContinuityEnabled();
});

const continuityStatusLabel = computed(() => {
  if (chatSettings.continuityOverride === true) return '本聊天强制开启';
  if (chatSettings.continuityOverride === false) return '本聊天已暂停';
  return (settings.continuityEnabled ?? true) ? '全局已启用' : '全局已关闭';
});

const mergedCharacters = computed(() =>
  resolveEffectiveCharacters(
    settings.globalCharacters,
    chatSettings.characters,
    chatSettings.enabledGlobalQualifiers,
  ),
);

const chatMessages = computed<STMessage[]>(() => {
  void revision.value;
  void activeChatIdRef.value;
  return [...(tryGetStContext()?.chat ?? [])];
});

interface SelectableFloor {
  messageId: number;
  swipeId: string;
  speaker: string;
  excerpt: string;
}

const selectableFloors = computed<SelectableFloor[]>(() => {
  const out: SelectableFloor[] = [];
  chatMessages.value.forEach((msg, index) => {
    if (!msg || msg.is_system || typeof msg.mes !== 'string') return;
    const cleaned = cleanMessageText(msg.mes, settings.textCleaning).cleanedText.replace(/\s+/g, ' ').trim();
    out.push({
      messageId: index,
      swipeId: getSwipeId(msg),
      speaker: msg.name || (msg.is_user ? '我' : '旁白'),
      excerpt: cleaned.slice(0, 36) + (cleaned.length > 36 ? '…' : ''),
    });
  });
  return out;
});

const lastFloorId = computed<number>(() => {
  const last = selectableFloors.value.at(-1);
  return last ? last.messageId : -1;
});

const floorOptions = computed<InkSelectOption<number>[]>(() =>
  selectableFloors.value
    .slice()
    .reverse()
    .map((floor) => ({
      value: floor.messageId,
      label: `第 ${floor.messageId} 楼 · ${floor.speaker}`,
      subtitle: floor.excerpt || '(空消息)',
    })),
);

watch(
  lastFloorId,
  (nextLast) => {
    if (
      !editorOpen.value &&
      nextLast >= 0 &&
      !selectableFloors.value.some((f) => f.messageId === form.messageId)
    ) {
      form.messageId = nextLast;
    }
  },
  { immediate: true },
);

const visualState = computed<VisualState>(() => {
  void revision.value;
  void branchImpacts.size;
  if (lastFloorId.value < 0) return createEmptyVisualState();
  return getVisualStateForMessage(lastFloorId.value);
});

const impactList = computed<AnnotationImpact[]>(() =>
  Array.from(branchImpacts.values()).sort((a, b) => a.messageId - b.messageId),
);

interface ManualEventEntry {
  chatId: string;
  messageId: number;
  swipeId: string;
  messageRef: STMessage;
  messageUid?: string;
  swipeUid?: string;
  event: VisualEvent;
  canonicalEntityId: string;
}

function canonicalEntity(entityId: string): string {
  if (entityId === 'scene') return 'scene';
  if (entityId.startsWith('obj:')) return normalizeObjectEntityId(entityId);
  return normalizeCharacterEntityId(entityId, mergedCharacters.value);
}

const manualEvents = computed<ManualEventEntry[]>(() => {
  void revision.value;
  const ctx = tryGetStContext();
  const chatId = ctx ? getChatId(ctx) : '';
  const list: ManualEventEntry[] = [];
  chatMessages.value.forEach((msg, messageId) => {
    if (!msg || msg.is_system) return;
    const rawMsg = toRaw(msg);
    const swipeId = getSwipeId(rawMsg);
    const data = getMessageInkframe(rawMsg);
    const bucket = getMessageBucket(rawMsg, swipeId);
    if (!bucket?.ledger?.length) return;
    for (const node of bucket.ledger) {
      if (node.schemaVersion !== 1) continue;
      if (data?.messageUid && node.messageUid !== data.messageUid) continue;
      if (bucket.swipeUid && node.swipeUid !== bucket.swipeUid) continue;
      for (const event of node.events) {
        if (event.source !== 'user') continue;
        list.push({
          chatId,
          messageId,
          swipeId,
          messageRef: rawMsg,
          messageUid: data?.messageUid,
          swipeUid: bucket.swipeUid,
          event,
          canonicalEntityId: canonicalEntity(event.entityId),
        });
      }
    }
  });
  return list;
});

function findManualEventForFact(fact: VisualFact): ManualEventEntry | undefined {
  if (fact.source !== 'user') return undefined;
  if (fact.sourceEventId) {
    return manualEvents.value.find((entry) => entry.event.id === fact.sourceEventId);
  }
  const targetEntity = canonicalEntity(fact.entityId);
  for (let i = manualEvents.value.length - 1; i >= 0; i -= 1) {
    const entry = manualEvents.value[i]!;
    if (
      entry.canonicalEntityId === targetEntity &&
      entry.event.field === fact.field &&
      (fact.evidence?.messageId === undefined || entry.messageId === fact.evidence.messageId)
    ) {
      return entry;
    }
  }
  return undefined;
}

function findManualClearEvent(charEntityId: string, field: string): ManualEventEntry | undefined {
  const targetEntity = canonicalEntity(charEntityId);
  for (let i = manualEvents.value.length - 1; i >= 0; i -= 1) {
    const entry = manualEvents.value[i]!;
    if (
      entry.event.operation === 'clear' &&
      entry.canonicalEntityId === targetEntity &&
      entry.event.field === field
    ) {
      return entry;
    }
  }
  return undefined;
}

function formatFieldLabel(field: string, category?: VisualFactCategory): string {
  if (Object.hasOwn(CATEGORY_LABELS, field)) {
    return CATEGORY_LABELS[field as VisualFactCategory];
  }
  if (field === 'owner') return '归属';
  if (category && !/\p{Script=Han}/u.test(field)) {
    return `${CATEGORY_LABELS[category]} (${field})`;
  }
  return field;
}

function formatOperationLabel(op: VisualEventOperation): string {
  switch (op) {
    case 'set': return '设定';
    case 'clear': return '清除';
    case 'transfer': return '转移';
    case 'enter_scene': return '换场';
    case 'leave_scene': return '离场';
  }
}

function resolveCharacterLabel(entityId: string, fallback?: string): string {
  const card = mergedCharacters.value.find((item) => `char:${item.id}` === entityId);
  if (card) return card.qualifier ? `${card.name}#${card.qualifier}` : card.name;
  if (fallback?.trim()) return fallback.trim();
  const fromManual = manualEvents.value.find((entry) => entry.canonicalEntityId === entityId)?.event.entityLabel;
  if (fromManual?.trim()) return fromManual.trim();
  return entityId.replace(/^char:/, '');
}

const sceneFacts = computed<VisualFact[]>(() => Object.values(visualState.value.scene));

interface CharacterStateGroup {
  entityId: string;
  label: string;
  facts: VisualFact[];
  clearedFields: string[];
}

const characterGroups = computed<CharacterStateGroup[]>(() => {
  const ids = new Set<string>([
    ...Object.keys(visualState.value.characters),
    ...Object.keys(visualState.value.clearedCharacterFields),
  ]);
  const groups: CharacterStateGroup[] = [];
  for (const entityId of ids) {
    const facts = Object.values(visualState.value.characters[entityId] ?? {});
    const clearedFields = visualState.value.clearedCharacterFields[entityId] ?? [];
    if (!facts.length && !clearedFields.length) continue;
    const label = resolveCharacterLabel(entityId, facts[0]?.entityLabel);
    groups.push({ entityId, label, facts, clearedFields });
  }
  return groups;
});

const objectFacts = computed<VisualFact[]>(() => Object.values(visualState.value.objects));

const activeFactCount = computed(
  () =>
    sceneFacts.value.length +
    characterGroups.value.reduce((acc, g) => acc + g.facts.length, 0) +
    objectFacts.value.length,
);

const knownCharacterNames = computed<string[]>(() => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const card of mergedCharacters.value) {
    const label = card.qualifier ? `${card.name}#${card.qualifier}` : card.name;
    if (label && !seen.has(label)) {
      seen.add(label);
      out.push(label);
    }
  }
  for (const group of characterGroups.value) {
    if (group.label && !seen.has(group.label)) {
      seen.add(group.label);
      out.push(group.label);
    }
  }
  return out;
});

const allowedCategories = computed<readonly VisualFactCategory[]>(() =>
  form.operation === 'transfer' ? TRANSFER_CATEGORIES : CATEGORIES_BY_ENTITY[form.entityKind],
);

const categoryOptions = computed<InkSelectOption<VisualFactCategory>[]>(() =>
  allowedCategories.value.map((cat) => ({
    value: cat,
    label: CATEGORY_LABELS[cat],
  })),
);

function selectOperation(op: EditableOperation): void {
  form.operation = op;
  if (op === 'enter_scene') {
    selectEntityKind('scene');
  } else if (op === 'transfer') {
    if (form.entityKind === 'scene') {
      form.entityKind = 'char';
    }
    form.category = 'held_item';
    form.field = 'held_item';
  } else {
    const allowed = CATEGORIES_BY_ENTITY[form.entityKind];
    if (!allowed.includes(form.category)) {
      const nextCat = allowed[0]!;
      form.category = nextCat;
      form.field = nextCat;
    }
  }
}

function selectEntityKind(kind: EntityKind): void {
  if (form.operation === 'enter_scene' && kind !== 'scene') return;
  if (form.operation === 'transfer' && kind === 'scene') return;
  form.entityKind = kind;
  if (form.operation === 'transfer') {
    if (!TRANSFER_CATEGORIES.includes(form.category)) {
      form.category = 'held_item';
      form.field = 'held_item';
    }
    return;
  }
  const allowed = CATEGORIES_BY_ENTITY[kind];
  if (!allowed.includes(form.category)) {
    const nextCat = allowed[0]!;
    form.category = nextCat;
    form.field = nextCat;
  }
}

function handleCategoryChange(next: string | number): void {
  const cat = next as VisualFactCategory;
  if (form.operation === 'transfer' && !TRANSFER_CATEGORIES.includes(cat)) return;
  const prevCat = form.category;
  form.category = cat;
  if (!form.field.trim() || form.field === prevCat) {
    form.field = cat;
  }
}

function handleRefresh(): void {
  refreshBranchImpacts();
  revision.value += 1;
  toast.info('已刷新当前剧情分支的视觉连续性分析');
}

function closeEditor(): void {
  editorSessionToken += 1;
  submitting.value = false;
  editorOpen.value = false;
  editorTarget.value = null;
}

function openEditor(): void {
  if (editorOpen.value) {
    closeEditor();
    return;
  }
  editorSessionToken += 1;
  submitting.value = false;
  if (lastFloorId.value >= 0) {
    form.messageId = lastFloorId.value;
    editorTarget.value = captureFloorTarget(lastFloorId.value);
  } else {
    editorTarget.value = null;
  }
  editorOpen.value = true;
}

function handleSelectFloor(value: string | number): void {
  const nextId = Number(value);
  form.messageId = nextId;
  const expectedChatId = editorTarget.value?.chatId;
  const nextTarget = captureFloorTarget(nextId);
  if (expectedChatId && nextTarget && nextTarget.chatId !== expectedChatId) {
    resetFormState();
    toast.warning('当前聊天已切换，请重新填写视觉事实');
    return;
  }
  editorTarget.value = nextTarget;
}

function handleJumpToFloor(messageId: number, annotationId?: string): void {
  closeSettings();
  const jumped = jumpToChatMessage(messageId, annotationId);
  if (!jumped) {
    toast.info(`未在当前页面找到第 ${messageId} 楼元素`);
  }
}

function firstSourceFloor(impact: AnnotationImpact): number | undefined {
  return impact.reasons.find((r) => r.sourceMessageId !== undefined)?.sourceMessageId;
}

function formatObjectValue(fact: VisualFact): string {
  if (fact.field === 'owner' && fact.value.startsWith('char:')) {
    return `持有者：@${resolveCharacterLabel(fact.value)}`;
  }
  return fact.value;
}

async function handleClearFact(fact: VisualFact): Promise<void> {
  if (lastFloorId.value < 0) return;
  const target = captureFloorTarget(lastFloorId.value);
  if (!target || !isSameActiveChat(target.chatId)) {
    toast.warning('当前聊天或楼层已变更，已取消清除');
    return;
  }
  busyFactKey.value = fact.id;
  try {
    await addManualContinuityEvent(
      target.messageId,
      {
        operation: 'clear',
        entityId: fact.entityId,
        entityLabel: fact.entityLabel,
        category: fact.category,
        field: fact.field,
        evidenceQuote: '用户手动清除',
      },
      {
        swipeId: target.swipeId,
        guard: buildTargetGuard(target),
      },
    );
    revision.value += 1;
    toast.success(`已清除「${fact.entityLabel} · ${formatFieldLabel(fact.field, fact.category)}」`);
  } catch (error) {
    toast.error(`清除失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    busyFactKey.value = null;
  }
}

async function handleDeleteManualEvent(entry: ManualEventEntry): Promise<void> {
  if (!isSameActiveChat(entry.chatId)) {
    toast.warning('当前聊天已切换，无法删除旧聊天的人工视觉事件');
    return;
  }
  const accepted = await confirm({
    title: '删除人工视觉事件',
    message: `确定删除第 ${entry.messageId} 楼的人工「${formatOperationLabel(entry.event.operation)} · ${entry.event.entityLabel}」记录吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  if (
    !isSameActiveChat(entry.chatId) ||
    toRaw(tryGetStContext()?.chat?.[entry.messageId]) !== entry.messageRef
  ) {
    toast.warning('当前聊天或目标楼层已变更，已取消删除');
    return;
  }

  busyFactKey.value = entry.event.id;
  try {
    const removed = await removeManualContinuityEvent(entry.messageId, entry.event.id, {
      swipeId: entry.swipeId,
      guard: {
        chatId: entry.chatId,
        messageRef: entry.messageRef,
        messageUid: entry.messageUid,
        swipeUid: entry.swipeUid,
      },
    });
    revision.value += 1;
    if (removed) {
      toast.success('已删除人工视觉事件并重新计算涟漪');
    } else {
      toast.warning('未找到对应的人工视觉事件');
    }
  } catch (error) {
    toast.error(`删除失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    busyFactKey.value = null;
  }
}

async function handleSubmitEvent(): Promise<void> {
  if (lastFloorId.value < 0) {
    toast.warning('当前没有可用的聊天楼层');
    return;
  }

  const target =
    editorTarget.value && editorTarget.value.messageId === form.messageId
      ? editorTarget.value
      : captureFloorTarget(form.messageId);
  if (!target || !isSameActiveChat(target.chatId)) {
    resetFormState();
    toast.warning('当前聊天已切换，已取消写入视觉事实');
    return;
  }

  const category: VisualFactCategory =
    form.operation === 'transfer' && !TRANSFER_CATEGORIES.includes(form.category)
      ? 'held_item'
      : form.category;
  const field = form.field.trim() || category;
  const value = form.value.trim();
  const evidenceQuote = form.evidenceQuote.trim();
  let entityId = 'scene';
  let entityLabel = '场景';

  if (form.entityKind === 'char') {
    const cleanName = form.entityName.trim().replace(/^@+/, '');
    if (!cleanName) {
      toast.warning('请填写角色名称');
      return;
    }
    entityId = normalizeCharacterEntityId(cleanName, mergedCharacters.value);
    entityLabel = resolveCharacterLabel(entityId, cleanName);
  } else if (form.entityKind === 'obj') {
    const cleanObj = form.entityName.trim();
    if (!cleanObj) {
      toast.warning('请填写道具名称');
      return;
    }
    entityId = normalizeObjectEntityId(cleanObj);
    entityLabel = cleanObj;
  }

  let targetEntityId: string | undefined;
  let targetEntityLabel: string | undefined;
  if (form.operation === 'transfer') {
    const cleanTarget = form.targetName.trim().replace(/^@+/, '');
    if (!cleanTarget) {
      toast.warning('请填写接收道具的目标角色');
      return;
    }
    targetEntityId = normalizeCharacterEntityId(cleanTarget, mergedCharacters.value);
    targetEntityLabel = resolveCharacterLabel(targetEntityId, cleanTarget);
    if (targetEntityId === entityId) {
      toast.warning('转移目标角色不能与原持有者相同');
      return;
    }
    if (form.entityKind === 'char' && !value) {
      toast.warning('请填写要转移的道具名称');
      return;
    }
  } else if (form.operation === 'set' && !value) {
    toast.warning('请填写视觉事实的内容值');
    return;
  }

  const session = editorSessionToken;
  submitting.value = true;
  try {
    await addManualContinuityEvent(
      target.messageId,
      {
        operation: form.operation,
        entityId,
        entityLabel,
        category,
        field,
        ...(value ? { value } : {}),
        ...(targetEntityId ? { targetEntityId, targetEntityLabel } : {}),
        ...(evidenceQuote ? { evidenceQuote } : {}),
      },
      {
        swipeId: target.swipeId,
        guard: buildTargetGuard(target),
      },
    );
    revision.value += 1;
    if (session === editorSessionToken && editorOpen.value) {
      form.value = '';
      form.evidenceQuote = '';
      closeEditor();
    }
    toast.success('已写入因果视觉账本并刷新跨楼联动');
  } catch (error) {
    toast.error(`写入失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (session === editorSessionToken) {
      submitting.value = false;
    }
  }
}
</script>

<template>
  <div class="ink-page" data-ink-page="continuity">
    <!-- Manual Event Editor Sub-page -->
    <InkSubPage
      v-if="editorOpen"
      subtitle="视觉连续性"
      title="手动记录视觉事实"
      data-ink-editor="continuity-event"
      @back="closeEditor"
    >
      <div class="ink-editor-grid ink-editor-grid--2">
        <InkSelect
          :model-value="form.messageId"
          :options="floorOptions"
          label="目标楼层"
          size="sm"
          data-ink-select="continuity-floor"
          @update:model-value="handleSelectFloor"
        />

        <div class="ink-field">
          <span class="ink-field-label">操作类型</span>
          <div class="ink-segmented" role="radiogroup" aria-label="视觉事实操作">
            <button
              v-for="item in OPERATION_OPTIONS"
              :key="item.value"
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': form.operation === item.value }"
              :data-ink-continuity-op="item.value"
              @click="selectOperation(item.value)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <div class="ink-field">
          <span class="ink-field-label">对象层级</span>
          <div class="ink-segmented" role="radiogroup" aria-label="视觉事实对象">
            <button
              v-for="item in ENTITY_OPTIONS"
              :key="item.value"
              type="button"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': form.entityKind === item.value }"
              :disabled="
                (form.operation === 'enter_scene' && item.value !== 'scene') ||
                (form.operation === 'transfer' && item.value === 'scene')
              "
              :data-ink-continuity-entity="item.value"
              @click="selectEntityKind(item.value)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <InkSelect
          :model-value="form.category"
          :options="categoryOptions"
          label="类别"
          size="sm"
          data-ink-select="continuity-category"
          @update:model-value="handleCategoryChange"
        />
      </div>

      <div v-if="form.entityKind !== 'scene'" class="ink-editor-grid ink-editor-grid--2">
        <div class="ink-continuity-field-col">
          <InkInput
            v-model="form.entityName"
            :label="form.entityKind === 'char' ? '角色名称' : '道具名称'"
            size="sm"
            :placeholder="form.entityKind === 'char' ? '例如：白露' : '例如：黑色雨伞'"
            data-ink-input="continuity-entity-name"
          />
          <div
            v-if="form.entityKind === 'char' && knownCharacterNames.length > 0"
            class="ink-continuity-chips"
          >
            <button
              v-for="name in knownCharacterNames"
              :key="name"
              type="button"
              class="ink-continuity-chip"
              @click="form.entityName = name"
            >
              @{{ name }}
            </button>
          </div>
        </div>

        <div v-if="form.operation === 'transfer'" class="ink-continuity-field-col">
          <InkInput
            v-model="form.targetName"
            label="接收目标角色"
            size="sm"
            placeholder="例如：林夏"
            data-ink-input="continuity-target-name"
          />
          <div v-if="knownCharacterNames.length > 0" class="ink-continuity-chips">
            <button
              v-for="name in knownCharacterNames"
              :key="name"
              type="button"
              class="ink-continuity-chip"
              @click="form.targetName = name"
            >
              @{{ name }}
            </button>
          </div>
        </div>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="form.field"
          label="字段键名"
          size="sm"
          placeholder="例如：wardrobe / outerwear / location"
          data-ink-input="continuity-field"
        />
        <InkInput
          v-if="form.operation !== 'clear'"
          v-model="form.value"
          :label="form.operation === 'transfer' ? '转移道具名称' : '事实内容值'"
          size="sm"
          :placeholder="
            form.operation === 'enter_scene'
              ? '例如：雨夜旧书店二楼'
              : form.operation === 'transfer'
                ? '例如：油纸伞'
                : '例如：湿透的白色衬衫'
          "
          data-ink-input="continuity-value"
        />
      </div>

      <InkInput
        v-model="form.evidenceQuote"
        label="依据说明（可选）"
        size="sm"
        placeholder="例如：手动纠偏：主角进门后脱下了长风衣"
        data-ink-input="continuity-evidence"
      />

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="closeEditor">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :loading="submitting"
          data-ink-action="submit-continuity-event"
          @click="handleSubmitEvent"
        >
          <SvgIcon name="pin" :size="13" />
          <span>写入并刷新涟漪</span>
        </InkButton>
      </template>
    </InkSubPage>

    <template v-else>
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <div class="ink-list-title-line">
            <h2 class="ink-page-title">因果视觉账本</h2>
            <span
              class="ink-badge"
              :class="continuityActive ? 'ink-badge--success' : 'ink-badge--muted'"
              data-ink-continuity-status
            >
              {{ continuityStatusLabel }}
            </span>
          </div>
          <p
            v-if="impactList.length === 0"
            class="ink-continuity-clean-note"
            data-ink-continuity-clean
          >
            <SvgIcon :name="continuityActive ? 'shield-check' : 'info'" :size="13" />
            <span>
              {{
                continuityActive
                  ? '当前剧情分支所有定稿插画均与视觉事实一致'
                  : '当前聊天已暂停因果视觉追踪（未进行一致性检测）'
              }}
            </span>
          </p>
          <p v-else class="ink-page-desc">
            前文修改或切换分支已影响下方定稿插画，可直接定位核对。
          </p>
        </div>

        <div class="ink-page-actions">
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="continuity-refresh"
            @click="handleRefresh"
          >
            <SvgIcon name="refresh" :size="13" />
            <span>刷新分析</span>
          </InkButton>
          <InkButton
            variant="primary"
            size="sm"
            :disabled="lastFloorId < 0"
            data-ink-action="continuity-toggle-editor"
            @click="openEditor"
          >
            <SvgIcon name="plus" :size="14" />
            <span>新增视觉事实</span>
          </InkButton>
        </div>
      </header>

      <!-- Ripple Impact Console (Only rendered when impacts exist) -->
      <section v-if="impactList.length > 0" class="ink-section ink-section--flush">
        <div class="ink-section-head">
          <div class="ink-section-heading">
            <h3 class="ink-section-title">
              <SvgIcon name="git-branch" :size="15" />
              <span>跨楼受影响插画清单</span>
              <span
                class="ink-badge ink-badge--warning"
                data-ink-continuity-impact-count
              >
                {{ impactList.length }} 处受影响
              </span>
            </h3>
          </div>
        </div>

        <div
          class="ink-continuity-impact-list"
          data-ink-continuity-impacts
        >
          <article
            v-for="impact in impactList"
            :key="impact.annotationId"
            class="ink-continuity-impact-card"
            :class="{
              'ink-continuity-impact-card--high': impact.severity === 'high',
            }"
            :data-ink-impact-id="impact.annotationId"
          >
            <div class="ink-continuity-impact-head">
              <div class="ink-list-title-line">
                <span
                  class="ink-badge"
                  :class="impact.severity === 'high' ? 'ink-badge--danger' : 'ink-badge--warning'"
                >
                  {{ impact.severity === 'high' ? '高影响' : '中影响' }}
                </span>
                <span class="ink-meta-tag ink-meta-tag--mono">
                  第 {{ impact.messageId }} 楼
                </span>
                <span class="ink-list-title">{{ impact.summary }}</span>
              </div>

              <div class="ink-list-actions">
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="jump-impact-target"
                  @click="handleJumpToFloor(impact.messageId, impact.annotationId)"
                >
                  <SvgIcon name="target" :size="13" />
                  <span>定位该楼</span>
                </InkButton>
                <InkButton
                  v-if="firstSourceFloor(impact) !== undefined"
                  variant="ghost"
                  size="sm"
                  data-ink-action="jump-impact-source"
                  @click="handleJumpToFloor(firstSourceFloor(impact)!)"
                >
                  <SvgIcon name="external-link" :size="13" />
                  <span>定位来源楼</span>
                </InkButton>
              </div>
            </div>

            <ul class="ink-continuity-reasons">
              <li
                v-for="(reason, idx) in impact.reasons"
                :key="`${reason.factId}-${idx}`"
                class="ink-continuity-reason-item"
              >
                <span class="ink-continuity-reason-key">
                  {{ reason.entityLabel }} · {{ formatFieldLabel(reason.field) }}
                </span>
                <span class="ink-continuity-reason-diff">
                  <del>{{ reason.previousValue }}</del>
                  <span aria-hidden="true">→</span>
                  <strong>{{ reason.currentValue || '已清除' }}</strong>
                </span>
                <span
                  v-if="reason.sourceMessageId !== undefined"
                  class="ink-meta-tag ink-meta-tag--mono"
                >
                  源自第 {{ reason.sourceMessageId }} 楼
                </span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <!-- Active Visual State Grouped by 3 Layers -->
      <InkEmptyState
        v-if="lastFloorId < 0"
        icon="git-branch"
        title="当前没有打开的聊天记录"
        description="生成插画或写入视觉事实后，将在此展示视觉账本。"
      />

      <template v-else>
        <section class="ink-section" data-ink-continuity-group="scene">
          <div class="ink-section-head">
            <h3 class="ink-section-title">
              <SvgIcon name="compass" :size="15" />
              <span>场景环境</span>
              <span class="ink-filter-count">({{ sceneFacts.length }})</span>
            </h3>
            <span class="ink-field-hint">
              已追踪 {{ selectableFloors.length }} 层楼 · 共 {{ activeFactCount }} 条生效事实
            </span>
          </div>

          <p v-if="sceneFacts.length === 0" class="ink-continuity-empty-compact">
            暂未记录场景环境事实（地点、时间、天气、光线或氛围）
          </p>

          <div v-else class="ink-list">
            <div
              v-for="fact in sceneFacts"
              :key="fact.id"
              class="ink-list-row"
              :data-ink-fact-id="fact.id"
            >
              <div class="ink-list-main">
                <div class="ink-list-title-line">
                  <span class="ink-meta-tag">
                    {{ formatFieldLabel(fact.field, fact.category) }}
                  </span>
                  <span class="ink-list-title">{{ fact.value }}</span>
                  <span v-if="fact.pinned || fact.source === 'user'" class="ink-badge ink-badge--accent">
                    <SvgIcon name="pin" :size="11" />
                    <span>人工锁定</span>
                  </span>
                </div>
                <div class="ink-list-meta">
                  <button
                    v-if="fact.evidence?.messageId !== undefined"
                    type="button"
                    class="ink-meta-tag ink-meta-tag--mono ink-continuity-floor-tag"
                    @click="handleJumpToFloor(fact.evidence.messageId)"
                  >
                    源自第 {{ fact.evidence.messageId }} 楼
                  </button>
                  <span v-if="fact.evidence?.quote">{{ fact.evidence.quote }}</span>
                </div>
              </div>

              <div class="ink-list-actions">
                <InkButton
                  v-if="findManualEventForFact(fact)"
                  variant="ghost"
                  size="sm"
                  :loading="busyFactKey === findManualEventForFact(fact)?.event.id"
                  data-ink-action="delete-manual-event"
                  @click="handleDeleteManualEvent(findManualEventForFact(fact)!)"
                >
                  <SvgIcon name="trash" :size="13" />
                  <span>删人工事件</span>
                </InkButton>
                <InkButton
                  variant="ghost"
                  size="sm"
                  :loading="busyFactKey === fact.id"
                  data-ink-action="clear-fact"
                  @click="handleClearFact(fact)"
                >
                  <SvgIcon name="x-circle" :size="13" />
                  <span>清除</span>
                </InkButton>
              </div>
            </div>
          </div>
        </section>

        <section class="ink-section" data-ink-continuity-group="characters">
          <div class="ink-section-head">
            <h3 class="ink-section-title">
              <SvgIcon name="user" :size="15" />
              <span>角色持续状态</span>
              <span class="ink-filter-count">({{ characterGroups.length }})</span>
            </h3>
          </div>

          <p v-if="characterGroups.length === 0" class="ink-continuity-empty-compact">
            暂未记录角色服装、发型、战损或持有物变化
          </p>

          <div v-else class="ink-continuity-char-groups">
            <div
              v-for="group in characterGroups"
              :key="group.entityId"
              class="ink-continuity-char-card"
              :data-ink-continuity-char="group.entityId"
            >
              <div class="ink-continuity-char-head">
                <span class="ink-list-title">@{{ group.label }}</span>
                <span class="ink-filter-count">{{ group.facts.length }} 项生效</span>
              </div>

              <div v-if="group.facts.length > 0" class="ink-list">
                <div
                  v-for="fact in group.facts"
                  :key="fact.id"
                  class="ink-list-row"
                  :data-ink-fact-id="fact.id"
                >
                  <div class="ink-list-main">
                    <div class="ink-list-title-line">
                      <span class="ink-meta-tag">
                        {{ formatFieldLabel(fact.field, fact.category) }}
                      </span>
                      <span class="ink-list-title">{{ fact.value }}</span>
                      <span
                        v-if="fact.pinned || fact.source === 'user'"
                        class="ink-badge ink-badge--accent"
                      >
                        <SvgIcon name="pin" :size="11" />
                        <span>人工锁定</span>
                      </span>
                    </div>
                    <div class="ink-list-meta">
                      <button
                        v-if="fact.evidence?.messageId !== undefined"
                        type="button"
                        class="ink-meta-tag ink-meta-tag--mono ink-continuity-floor-tag"
                        @click="handleJumpToFloor(fact.evidence.messageId)"
                      >
                        源自第 {{ fact.evidence.messageId }} 楼
                      </button>
                      <span v-if="fact.evidence?.quote">{{ fact.evidence.quote }}</span>
                    </div>
                  </div>

                  <div class="ink-list-actions">
                    <InkButton
                      v-if="findManualEventForFact(fact)"
                      variant="ghost"
                      size="sm"
                      :loading="busyFactKey === findManualEventForFact(fact)?.event.id"
                      data-ink-action="delete-manual-event"
                      @click="handleDeleteManualEvent(findManualEventForFact(fact)!)"
                    >
                      <SvgIcon name="trash" :size="13" />
                      <span>删人工事件</span>
                    </InkButton>
                    <InkButton
                      variant="ghost"
                      size="sm"
                      :loading="busyFactKey === fact.id"
                      data-ink-action="clear-fact"
                      @click="handleClearFact(fact)"
                    >
                      <SvgIcon name="x-circle" :size="13" />
                      <span>清除</span>
                    </InkButton>
                  </div>
                </div>
              </div>

              <div
                v-if="group.clearedFields.length > 0"
                class="ink-continuity-cleared-bar"
                data-ink-continuity-cleared
              >
                <span
                  v-for="field in group.clearedFields"
                  :key="field"
                  class="ink-badge ink-badge--warning"
                >
                  <span>{{ formatFieldLabel(field) }} · 已清除（不回退默认常服）</span>
                  <button
                    v-if="findManualClearEvent(group.entityId, field)"
                    type="button"
                    class="ink-continuity-inline-undo"
                    title="删除人工清除事件"
                    @click="handleDeleteManualEvent(findManualClearEvent(group.entityId, field)!)"
                  >
                    撤销
                  </button>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section class="ink-section" data-ink-continuity-group="objects">
          <div class="ink-section-head">
            <h3 class="ink-section-title">
              <SvgIcon name="bookmark" :size="15" />
              <span>追踪道具归属</span>
              <span class="ink-filter-count">({{ objectFacts.length }})</span>
            </h3>
          </div>

          <p v-if="objectFacts.length === 0" class="ink-continuity-empty-compact">
            暂未记录跨角色追踪的道具归属
          </p>

          <div v-else class="ink-list">
            <div
              v-for="fact in objectFacts"
              :key="fact.id"
              class="ink-list-row"
              :data-ink-fact-id="fact.id"
            >
              <div class="ink-list-main">
                <div class="ink-list-title-line">
                  <span class="ink-list-title">{{ fact.entityLabel }}</span>
                  <span class="ink-meta-tag">{{ formatObjectValue(fact) }}</span>
                  <span v-if="fact.pinned || fact.source === 'user'" class="ink-badge ink-badge--accent">
                    <SvgIcon name="pin" :size="11" />
                    <span>人工锁定</span>
                  </span>
                </div>
                <div class="ink-list-meta">
                  <button
                    v-if="fact.evidence?.messageId !== undefined"
                    type="button"
                    class="ink-meta-tag ink-meta-tag--mono ink-continuity-floor-tag"
                    @click="handleJumpToFloor(fact.evidence.messageId)"
                  >
                    源自第 {{ fact.evidence.messageId }} 楼
                  </button>
                  <span v-if="fact.evidence?.quote">{{ fact.evidence.quote }}</span>
                </div>
              </div>

              <div class="ink-list-actions">
                <InkButton
                  v-if="findManualEventForFact(fact)"
                  variant="ghost"
                  size="sm"
                  :loading="busyFactKey === findManualEventForFact(fact)?.event.id"
                  data-ink-action="delete-manual-event"
                  @click="handleDeleteManualEvent(findManualEventForFact(fact)!)"
                >
                  <SvgIcon name="trash" :size="13" />
                  <span>删人工事件</span>
                </InkButton>
                <InkButton
                  variant="ghost"
                  size="sm"
                  :loading="busyFactKey === fact.id"
                  data-ink-action="clear-fact"
                  @click="handleClearFact(fact)"
                >
                  <SvgIcon name="x-circle" :size="13" />
                  <span>清除</span>
                </InkButton>
              </div>
            </div>
          </div>
        </section>

        <!-- Collapsible All Manual Events Ledger -->
        <section v-if="manualEvents.length > 0" class="ink-section">
          <div class="ink-advanced-box">
            <button
              type="button"
              class="ink-advanced-trigger"
              :aria-expanded="manualListOpen ? 'true' : 'false'"
              data-ink-action="toggle-manual-events"
              @click="manualListOpen = !manualListOpen"
            >
              <span class="ink-advanced-trigger-main">
                <span>已记录的人工视觉事件</span>
                <span class="ink-meta-tag ink-meta-tag--mono">{{ manualEvents.length }}</span>
              </span>
              <SvgIcon
                name="chevron-down"
                :size="15"
                class="ink-collapse-chevron"
                :class="{ 'ink-collapse-chevron--open': manualListOpen }"
              />
            </button>

            <div v-if="manualListOpen" class="ink-advanced-body">
              <div class="ink-list">
                <div
                  v-for="entry in manualEvents"
                  :key="entry.event.id"
                  class="ink-list-row"
                  :data-ink-manual-event-id="entry.event.id"
                >
                  <div class="ink-list-main">
                    <div class="ink-list-title-line">
                      <span class="ink-meta-tag ink-meta-tag--accent">
                        {{ formatOperationLabel(entry.event.operation) }}
                      </span>
                      <span class="ink-meta-tag ink-meta-tag--mono">
                        第 {{ entry.messageId }} 楼
                      </span>
                      <span class="ink-list-title">
                        {{ entry.event.entityLabel }} · {{ formatFieldLabel(entry.event.field, entry.event.category) }}
                      </span>
                      <span v-if="entry.event.value" class="ink-list-meta">
                        = {{ entry.event.value }}
                      </span>
                      <span v-if="entry.event.targetEntityLabel" class="ink-list-meta">
                        → @{{ entry.event.targetEntityLabel }}
                      </span>
                    </div>
                    <div v-if="entry.event.evidenceQuote" class="ink-list-meta">
                      {{ entry.event.evidenceQuote }}
                    </div>
                  </div>
                  <div class="ink-list-actions">
                    <InkButton
                      variant="ghost"
                      size="sm"
                      :loading="busyFactKey === entry.event.id"
                      @click="handleDeleteManualEvent(entry)"
                    >
                      <SvgIcon name="trash" :size="13" />
                      <span>删除</span>
                    </InkButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>
