<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, toRaw, watch } from 'vue';
import {
  SPEECH_EMOTIONS,
  type CharacterCard,
  type CharacterDraftCandidate,
  type CharacterEmotionVoiceOverride,
  type CharacterExtractSourceKind,
  type CharacterVoiceConfig,
  type PromptMode,
  type SpeechEmotion,
  type TtsBackendType,
} from '../core/types';
import {
  characterIdentityKey,
  collectQualifierGroups,
  findDuplicateNameGroups,
  formatCharacterRef,
  normalizeCharacterName,
  normalizeCharacterQualifier,
} from '../core/charExpand';
import { parseCharacterPack, serializeCharacterPack } from '../core/characterImport';
import { getChatId, tryGetStContext } from '../st/context';
import { isServerImagePath } from '../st/files';
import {
  convertCharacterTraits,
  extractSingleCharacterFromNote,
  updateChatEnabledGlobalQualifiers,
} from '../state/characterTools';
import {
  imageHistoryEntries,
  imageHistoryLoaded,
  imageHistoryLoading,
  loadImageHistory,
} from '../state/imageHistory';
import {
  generateAndSaveCharacterAvatar,
  generateCharacterAvatarImage,
  generatingAvatarIds,
} from '../state/pipeline';
import { chatSettings, settings } from '../state/settings';
import { previewVoiceSample } from '../state/voicePipeline';
import CharacterBatchImportModal from './CharacterBatchImportModal.vue';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkSubPage,
  InkSwitch,
  InkTextarea,
  SvgIcon,
  useConfirm,
  useToast,
} from './components';
import type { InkSelectOption } from './components';
import {
  createUid,
  downloadJsonFile,
  enqueueChatSettingsMutation,
  formatSpeechEmotionLabel,
  formatTtsBackendLabel,
  persistSettings,
  uploadLocalImageFile,
} from './uiState';

const toast = useToast();
const { confirm } = useConfirm();

type CharacterScope = 'global' | 'chat';
const PAGE_SIZE = 40;
const activeScope = ref<CharacterScope>('global');

const currentList = computed<CharacterCard[]>(() =>
  activeScope.value === 'global' ? settings.globalCharacters : chatSettings.characters,
);

// List search, qualifier filtering & incremental pagination
const searchInput = ref('');
const debouncedSearch = ref('');
const selectedQualifierFilter = ref<'all' | string>('all');
const visibleCount = ref(PAGE_SIZE);
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchInput, (next) => {
  if (searchDebounceTimer !== null) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  const trimmed = next.trim();
  if (!trimmed) {
    debouncedSearch.value = '';
    return;
  }
  searchDebounceTimer = setTimeout(() => {
    searchDebounceTimer = null;
    debouncedSearch.value = trimmed;
  }, 150);
});

function flushSearchNow(): void {
  if (searchDebounceTimer !== null) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  debouncedSearch.value = searchInput.value.trim();
}

function clearSearch(): void {
  if (searchDebounceTimer !== null) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  searchInput.value = '';
  debouncedSearch.value = '';
}

const qualifierGroups = computed(() => collectQualifierGroups(currentList.value));
const globalQualifierGroups = computed(() => collectQualifierGroups(settings.globalCharacters));

watch(
  [activeScope, qualifierGroups],
  ([, groups]) => {
    if (
      selectedQualifierFilter.value !== 'all' &&
      !groups.some((group) => group.qualifier === selectedQualifierFilter.value)
    ) {
      selectedQualifierFilter.value = 'all';
    }
  },
);

watch([activeScope, selectedQualifierFilter, debouncedSearch], () => {
  visibleCount.value = PAGE_SIZE;
});

const duplicateNameGroups = computed(() =>
  findDuplicateNameGroups([...settings.globalCharacters, ...chatSettings.characters]),
);

function isDuplicateUnqualified(card: CharacterCard): boolean {
  if (card.qualifier) return false;
  return duplicateNameGroups.value.has(normalizeCharacterName(card.name).toLocaleLowerCase());
}

const filteredList = computed<CharacterCard[]>(() => {
  let list = currentList.value;
  if (selectedQualifierFilter.value !== 'all') {
    const target = selectedQualifierFilter.value;
    list = list.filter((card) => normalizeCharacterQualifier(card.qualifier) === target);
  }
  const query = debouncedSearch.value.toLocaleLowerCase();
  if (!query) return list;
  return list.filter((card) => {
    if (card.name.toLocaleLowerCase().includes(query)) return true;
    if (card.qualifier?.toLocaleLowerCase().includes(query)) return true;
    if (card.aliases.some((alias) => alias.toLocaleLowerCase().includes(query))) return true;
    if (card.briefNote?.toLocaleLowerCase().includes(query)) return true;
    if (card.staticTraits.tags.toLocaleLowerCase().includes(query)) return true;
    if (card.staticTraits.natural.toLocaleLowerCase().includes(query)) return true;
    return false;
  });
});

const displayedList = computed<CharacterCard[]>(() =>
  filteredList.value.slice(0, visibleCount.value),
);

const remainingCount = computed<number>(() =>
  Math.max(0, filteredList.value.length - visibleCount.value),
);

// Chat-level enabled global qualifier groups control
const updatingGlobalQualifiers = ref(false);

const isAllGlobalQualifiersEnabled = computed<boolean>(
  () => chatSettings.enabledGlobalQualifiers === undefined,
);

function isGlobalQualifierEnabled(qualifier: string): boolean {
  const enabled = chatSettings.enabledGlobalQualifiers;
  if (enabled === undefined) return true;
  return enabled.includes(qualifier);
}

async function applyEnabledGlobalQualifiers(next: string[] | undefined): Promise<void> {
  if (updatingGlobalQualifiers.value) return;
  const ctx = tryGetStContext();
  const guard = ctx
    ? { chatId: getChatId(ctx), metadataRef: ctx.chatMetadata }
    : undefined;
  updatingGlobalQualifiers.value = true;
  try {
    await updateChatEnabledGlobalQualifiers(next, guard);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      toast.warning(error.message || '当前聊天已切换，未能保存全局标注筛选');
    } else {
      toast.error(`保存全局标注组筛选失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    updatingGlobalQualifiers.value = false;
  }
}

function toggleChatGlobalQualifier(qualifier: string): void {
  if (updatingGlobalQualifiers.value) return;
  const allQualifiers = globalQualifierGroups.value.map((group) => group.qualifier);
  const currentSet = new Set(
    chatSettings.enabledGlobalQualifiers === undefined
      ? allQualifiers
      : chatSettings.enabledGlobalQualifiers,
  );
  if (currentSet.has(qualifier)) currentSet.delete(qualifier);
  else currentSet.add(qualifier);

  const allSelected =
    allQualifiers.length > 0 && allQualifiers.every((item) => currentSet.has(item));
  void applyEnabledGlobalQualifiers(allSelected ? undefined : [...currentSet]);
}

// Batch Import Modal & Character Pack Import / Export
const batchImportOpen = ref(false);
const batchImportStep = ref<'source' | 'review'>('source');
const batchImportSourceKind = ref<CharacterExtractSourceKind>('st_current');
const batchImportCandidates = ref<CharacterDraftCandidate[]>([]);
const packUploadInput = ref<HTMLInputElement | null>(null);
let packFileLoadToken = 0;

function openBatchImportModal(): void {
  packFileLoadToken += 1;
  batchImportStep.value = 'source';
  batchImportSourceKind.value = 'st_current';
  batchImportCandidates.value = [];
  batchImportOpen.value = true;
}

async function handlePackFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const token = ++packFileLoadToken;
  try {
    const raw = await file.text();
    if (token !== packFileLoadToken) return;
    const candidates = parseCharacterPack(raw);
    if (token !== packFileLoadToken) return;
    if (candidates.length === 0) {
      toast.warning('角色包中没有可导入的角色');
      return;
    }
    batchImportCandidates.value = candidates;
    batchImportStep.value = 'review';
    batchImportSourceKind.value = 'pack';
    batchImportOpen.value = true;
  } catch (error) {
    if (token !== packFileLoadToken) return;
    toast.error(`导入角色包失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

function handleExportCharacterPack(): void {
  const filter = selectedQualifierFilter.value === 'all' ? undefined : selectedQualifierFilter.value;
  const list = currentList.value;
  const exportCards =
    filter === undefined
      ? list
      : list.filter((card) => normalizeCharacterQualifier(card.qualifier) === filter);
  if (exportCards.length === 0) {
    toast.warning('当前分组没有可导出的角色卡');
    return;
  }
  let json: string;
  try {
    json = serializeCharacterPack(list, filter);
  } catch (error) {
    toast.error(`导出角色包失败：${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  const scopeSlug = activeScope.value === 'global' ? 'global' : 'chat';
  const groupSlug = filter === undefined ? 'all' : filter || 'untagged';
  const filename = `sceneweave-characters-${scopeSlug}-${groupSlug}.json`;
  if (downloadJsonFile(filename, json)) {
    toast.success(`已导出 ${exportCards.length} 张角色卡`);
  } else {
    toast.error('当前环境无法触发文件下载');
  }
}

function handleBatchImported(stats: {
  added: number;
  updated: number;
  skipped: number;
  total: number;
  scope: CharacterScope;
}): void {
  if (stats.scope !== activeScope.value && (stats.added > 0 || stats.updated > 0)) {
    activeScope.value = stats.scope;
  }
}

interface CharacterEmotionRefDraft {
  emotion: SpeechEmotion;
  voiceId: string;
  refAudioPath: string;
  promptText: string;
  promptLang: string;
  styleHint: string;
}

interface CharacterDraft {
  id: string;
  isNew: boolean;
  scope: CharacterScope;
  chatId?: string;
  metadataRef?: Record<string, unknown>;
  name: string;
  qualifier: string;
  avatarImage?: string;
  referenceImage?: string;
  aliasesText: string;
  briefNote: string;
  staticTags: string;
  staticNatural: string;
  dynamicTags: string;
  dynamicNatural: string;
  // Optional TTS voice configuration
  hadVoice: boolean;
  voiceEnabled: boolean;
  voiceProfileId: string;
  voiceId: string;
  voiceRefAudioPath: string;
  voicePromptText: string;
  voicePromptLang: string;
  voiceSpeed: string;
  voicePitch: string;
  voiceStyleHint: string;
  voiceEmotionRefs: CharacterEmotionRefDraft[];
}

type CharacterEditorTab = 'appearance' | 'voice';

const charDraft = ref<CharacterDraft | null>(null);
const editorTab = ref<CharacterEditorTab>('appearance');
const dynamicSectionOpen = ref(false);
const secondaryStaticOpen = ref(false);
const secondaryDynamicOpen = ref(false);
const secondaryVoiceFieldsOpen = ref(false);
const voiceTuningOpen = ref(false);
const emotionOverridesOpen = ref(false);
const pendingEmotionToAdd = ref<SpeechEmotion>('happy');
const previewEmotion = ref<SpeechEmotion>('neutral');
const voicePreviewing = ref(false);
const avatarUploadInput = ref<HTMLInputElement | null>(null);
const avatarUploading = ref(false);
const avatarGenerating = ref(false);
const avatarPickerOpen = ref(false);
const refUploadInput = ref<HTMLInputElement | null>(null);
const refUploading = ref(false);
const refPickerOpen = ref(false);
const aiFillInput = ref('');
const aiFilling = ref(false);
const traitConverting = ref(false);
const brokenAvatars = reactive<Record<string, boolean>>({});
let avatarActionToken = 0;
let activeAvatarUploadToken = 0;
let activeAvatarGenToken = 0;
let avatarDirtyInDraft = false;
let refActionToken = 0;
let activeRefUploadToken = 0;
let chatCharacterMutationVersion = 0;
let aiAssistToken = 0;
let aiFillAbort: AbortController | null = null;
let traitConvertAbort: AbortController | null = null;

interface AiAssistBaseline {
  name: string;
  qualifier: string;
  aliasesText: string;
  briefNote: string;
  staticTags: string;
  staticNatural: string;
  dynamicTags: string;
  dynamicNatural: string;
}

function captureAiAssistBaseline(draft: CharacterDraft): AiAssistBaseline {
  return {
    name: draft.name,
    qualifier: draft.qualifier,
    aliasesText: draft.aliasesText,
    briefNote: draft.briefNote,
    staticTags: draft.staticTags,
    staticNatural: draft.staticNatural,
    dynamicTags: draft.dynamicTags,
    dynamicNatural: draft.dynamicNatural,
  };
}

const activePromptMode = computed<PromptMode>(() => {
  const profile = settings.profiles.find((p) => p.id === settings.activeProfileId);
  return profile?.promptMode ?? 'tags';
});

const draftRefPreview = computed<string>(() => {
  const draft = charDraft.value;
  if (!draft) return '@角色名';
  const cleanName = normalizeCharacterName(draft.name) || '角色名';
  return formatCharacterRef({ name: cleanName, qualifier: draft.qualifier });
});

const draftDuplicateWarning = computed<string>(() => {
  const draft = charDraft.value;
  if (!draft) return '';
  const cleanName = normalizeCharacterName(draft.name);
  if (!cleanName) return '';
  const lowerName = cleanName.toLocaleLowerCase();
  const targetIdentity = characterIdentityKey({ name: cleanName, qualifier: draft.qualifier });
  const cleanQualifier = normalizeCharacterQualifier(draft.qualifier);

  const sameScopeOthers = (
    draft.scope === 'global' ? settings.globalCharacters : chatSettings.characters
  ).filter((card) => card.id !== draft.id);
  const allOthers = [...settings.globalCharacters, ...chatSettings.characters].filter(
    (card) => card.id !== draft.id,
  );

  const exactCollision = sameScopeOthers.find(
    (card) => characterIdentityKey(card) === targetIdentity,
  );
  if (exactCollision) {
    return `当前作用域已存在相同标识「${formatCharacterRef(exactCollision)}」，建议补充或修改特殊标注以区分。`;
  }

  const sameNameOther = allOthers.find(
    (card) => normalizeCharacterName(card.name).toLocaleLowerCase() === lowerName,
  );
  if (sameNameOther) {
    if (!cleanQualifier) {
      return `名录中已存在同名角色「${formatCharacterRef(sameNameOther)}」，建议填写特殊标注以免 @ 引用混淆。`;
    }
    const mergedCollision = allOthers.find((card) => characterIdentityKey(card) === targetIdentity);
    if (mergedCollision) {
      return `合并名录中已存在「${formatCharacterRef(mergedCollision)}」（当前聊天卡会覆盖同名同标注全局卡），如需并存请使用不同特殊标注。`;
    }
  }
  return '';
});

watch(activePromptMode, (mode) => {
  const draft = charDraft.value;
  if (!draft) return;
  if (mode === 'tags') {
    if (draft.staticNatural.trim()) secondaryStaticOpen.value = true;
    if (draft.dynamicNatural.trim()) secondaryDynamicOpen.value = true;
  } else if (mode === 'natural') {
    if (draft.staticTags.trim()) secondaryStaticOpen.value = true;
    if (draft.dynamicTags.trim()) secondaryDynamicOpen.value = true;
  }
});

function abortAllAiAssist(): void {
  aiAssistToken += 1;
  if (aiFillAbort) {
    aiFillAbort.abort();
    aiFillAbort = null;
  }
  if (traitConvertAbort) {
    traitConvertAbort.abort();
    traitConvertAbort = null;
  }
  aiFilling.value = false;
  traitConverting.value = false;
}

async function handleAiFillCharacter(): Promise<void> {
  if (aiFilling.value) {
    abortAllAiAssist();
    toast.info('已取消 AI 拆填');
    return;
  }
  const draft = charDraft.value;
  if (!draft) return;
  const description = aiFillInput.value.trim();
  if (!description) {
    toast.warning('请先输入或粘贴角色设定描述');
    return;
  }
  abortAllAiAssist();
  const token = aiAssistToken;
  const controller = new AbortController();
  aiFillAbort = controller;
  const expectedDraftId = draft.id;
  const baseline = captureAiAssistBaseline(draft);
  aiFilling.value = true;
  try {
    const result = await extractSingleCharacterFromNote({
      description,
      name: normalizeCharacterName(baseline.name) || undefined,
      qualifier: normalizeCharacterQualifier(baseline.qualifier) || undefined,
      signal: controller.signal,
    });
    if (
      token !== aiAssistToken ||
      aiFillAbort !== controller ||
      controller.signal.aborted ||
      !charDraft.value ||
      charDraft.value.id !== expectedDraftId
    ) {
      return;
    }
    const target = charDraft.value;
    if (
      normalizeCharacterName(target.name) !== normalizeCharacterName(baseline.name) ||
      normalizeCharacterQualifier(target.qualifier) !== normalizeCharacterQualifier(baseline.qualifier)
    ) {
      toast.info('角色名或特殊标注已修改，已放弃过时的 AI 提取结果');
      return;
    }

    let preservedManualFields = false;
    const applyField = (
      field: keyof AiAssistBaseline,
      nextValue: string,
      condition = true,
    ): void => {
      if (!condition || !nextValue) return;
      if (target[field] === baseline[field]) {
        target[field] = nextValue;
      } else if (target[field] !== nextValue) {
        preservedManualFields = true;
      }
    };

    applyField('name', result.name, !baseline.name.trim());
    applyField('qualifier', result.qualifier ?? '', !baseline.qualifier.trim());
    if (result.aliases.length > 0) {
      const mergedAliases = parseAliases(
        [baseline.aliasesText, ...result.aliases].filter(Boolean).join(', '),
      ).join(', ');
      if (target.aliasesText === baseline.aliasesText) {
        target.aliasesText = mergedAliases;
      } else if (target.aliasesText !== mergedAliases) {
        preservedManualFields = true;
      }
    }
    applyField('briefNote', result.briefNote ?? '');
    applyField('staticTags', result.staticTraits.tags);
    applyField('staticNatural', result.staticTraits.natural);
    applyField('dynamicTags', result.defaultDynamic?.tags ?? '');
    applyField('dynamicNatural', result.defaultDynamic?.natural ?? '');

    if (target.dynamicTags.trim() || target.dynamicNatural.trim()) {
      dynamicSectionOpen.value = true;
    }
    if (activePromptMode.value === 'tags') {
      if (target.staticNatural.trim()) secondaryStaticOpen.value = true;
      if (target.dynamicNatural.trim()) secondaryDynamicOpen.value = true;
    } else if (activePromptMode.value === 'natural') {
      if (target.staticTags.trim()) secondaryStaticOpen.value = true;
      if (target.dynamicTags.trim()) secondaryDynamicOpen.value = true;
    }
    toast.success(
      preservedManualFields
        ? '已回填 AI 结果（已保留你刚手动编辑的字段）'
        : 'AI 已拆填角色外貌与档案',
    );
  } catch (error) {
    if (
      token !== aiAssistToken ||
      controller.signal.aborted ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      return;
    }
    toast.error(`AI 拆填失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (token === aiAssistToken && aiFillAbort === controller) {
      aiFillAbort = null;
      aiFilling.value = false;
    }
  }
}

async function handleConvertCharacterTraits(): Promise<void> {
  if (traitConverting.value) {
    abortAllAiAssist();
    toast.info('已取消外貌互转');
    return;
  }
  const draft = charDraft.value;
  if (!draft) return;
  const hasStaticTags = Boolean(draft.staticTags.trim());
  const hasStaticNatural = Boolean(draft.staticNatural.trim());
  const hasDynTags = Boolean(draft.dynamicTags.trim());
  const hasDynNatural = Boolean(draft.dynamicNatural.trim());
  if (!hasStaticTags && !hasStaticNatural && !hasDynTags && !hasDynNatural) {
    toast.warning('请先填写任意一侧外貌或常服描述');
    return;
  }

  const missingOneSide =
    (hasStaticTags !== hasStaticNatural) || (hasDynTags !== hasDynNatural);
  const direction = missingOneSide
    ? 'fill_missing'
    : activePromptMode.value === 'natural'
      ? 'natural_to_tags'
      : 'tags_to_natural';

  abortAllAiAssist();
  const token = aiAssistToken;
  const controller = new AbortController();
  traitConvertAbort = controller;
  const expectedDraftId = draft.id;
  const baseline = captureAiAssistBaseline(draft);
  traitConverting.value = true;
  try {
    const result = await convertCharacterTraits({
      name: normalizeCharacterName(baseline.name) || undefined,
      direction,
      staticTags: baseline.staticTags,
      staticNatural: baseline.staticNatural,
      dynamicTags: baseline.dynamicTags,
      dynamicNatural: baseline.dynamicNatural,
      signal: controller.signal,
    });
    if (
      token !== aiAssistToken ||
      traitConvertAbort !== controller ||
      controller.signal.aborted ||
      !charDraft.value ||
      charDraft.value.id !== expectedDraftId
    ) {
      return;
    }
    const target = charDraft.value;
    if (
      normalizeCharacterName(target.name) !== normalizeCharacterName(baseline.name) ||
      normalizeCharacterQualifier(target.qualifier) !== normalizeCharacterQualifier(baseline.qualifier)
    ) {
      toast.info('角色名或特殊标注已修改，已放弃过时的 AI 提取结果');
      return;
    }

    let preservedManualFields = false;
    const applyField = (
      field: keyof AiAssistBaseline,
      nextValue: string,
      condition = true,
    ): void => {
      if (!condition || !nextValue) return;
      if (target[field] === baseline[field]) {
        target[field] = nextValue;
      } else if (target[field] !== nextValue) {
        preservedManualFields = true;
      }
    };

    if (direction === 'fill_missing') {
      applyField('staticTags', result.staticTraits.tags, !baseline.staticTags.trim());
      applyField('staticNatural', result.staticTraits.natural, !baseline.staticNatural.trim());
      applyField('dynamicTags', result.defaultDynamic.tags, !baseline.dynamicTags.trim());
      applyField('dynamicNatural', result.defaultDynamic.natural, !baseline.dynamicNatural.trim());
    } else if (direction === 'tags_to_natural') {
      applyField('staticNatural', result.staticTraits.natural);
      applyField('dynamicNatural', result.defaultDynamic.natural);
    } else {
      applyField('staticTags', result.staticTraits.tags);
      applyField('dynamicTags', result.defaultDynamic.tags);
    }

    if (activePromptMode.value === 'tags') {
      if (target.staticNatural.trim()) secondaryStaticOpen.value = true;
      if (target.dynamicNatural.trim()) secondaryDynamicOpen.value = true;
    } else if (activePromptMode.value === 'natural') {
      if (target.staticTags.trim()) secondaryStaticOpen.value = true;
      if (target.dynamicTags.trim()) secondaryDynamicOpen.value = true;
    }
    toast.success(
      preservedManualFields
        ? '已回填 AI 结果（已保留你刚手动编辑的字段）'
        : '已完成外貌描述补全/互转',
    );
  } catch (error) {
    if (
      token !== aiAssistToken ||
      controller.signal.aborted ||
      (error instanceof Error && error.name === 'AbortError')
    ) {
      return;
    }
    toast.error(`外貌互转失败：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (token === aiAssistToken && traitConvertAbort === controller) {
      traitConvertAbort = null;
      traitConverting.value = false;
    }
  }
}

const isDraftAvatarGenerating = computed<boolean>(() => {
  if (avatarGenerating.value) return true;
  const draft = charDraft.value;
  if (!draft) return false;
  return generatingAvatarIds.has(draft.id);
});

function bumpAvatarActionToken(): number {
  avatarActionToken += 1;
  return avatarActionToken;
}

function bumpRefActionToken(): number {
  refActionToken += 1;
  return refActionToken;
}

function hasValidAvatar(path: string | undefined): boolean {
  return Boolean(path && !brokenAvatars[path]);
}

function markAvatarBroken(path: string | undefined): void {
  if (path) brokenAvatars[path] = true;
}

function setDraftAvatar(
  path: string | undefined,
  options: { markDirty?: boolean } = {},
): void {
  if (!charDraft.value) return;
  if (path) delete brokenAvatars[path];
  charDraft.value.avatarImage = path;
  if (options.markDirty !== false) {
    avatarDirtyInDraft = true;
  }
}

watch(
  () => {
    const draft = charDraft.value;
    if (!draft || draft.isNew) return undefined;
    const list = draft.scope === 'global' ? settings.globalCharacters : chatSettings.characters;
    return list.find((c) => c.id === draft.id)?.avatarImage;
  },
  (nextAvatar, prevAvatar) => {
    const draft = charDraft.value;
    if (
      !draft ||
      draft.isNew ||
      avatarDirtyInDraft ||
      avatarUploading.value ||
      avatarGenerating.value
    ) {
      return;
    }
    if (
      draft.scope === 'chat' &&
      ((draft.chatId !== undefined && currentChatScopeId() !== draft.chatId) ||
        (draft.metadataRef !== undefined &&
          tryGetStContext()?.chatMetadata !== toRaw(draft.metadataRef)))
    ) {
      return;
    }
    if (nextAvatar !== prevAvatar && draft.avatarImage !== nextAvatar) {
      setDraftAvatar(nextAvatar, { markDirty: false });
    }
  },
);

function removeDraftAvatar(): void {
  bumpAvatarActionToken();
  setDraftAvatar(undefined);
}

function setDraftReferenceImage(path: string | undefined): void {
  if (!charDraft.value) return;
  if (path) delete brokenAvatars[path];
  charDraft.value.referenceImage = path;
}

function removeDraftReferenceImage(): void {
  bumpRefActionToken();
  setDraftReferenceImage(undefined);
}

function switchScope(next: CharacterScope): void {
  packFileLoadToken += 1;
  activeScope.value = next;
  selectedQualifierFilter.value = 'all';
  if (charDraft.value && charDraft.value.scope !== next) {
    closeEditor();
  }
}

function parseAliases(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,，]/)) {
    const trimmed = part.trim();
    if (trimmed && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

function hasDefaultDynamic(card: CharacterCard): boolean {
  return Boolean(card.defaultDynamic?.tags?.trim() || card.defaultDynamic?.natural?.trim());
}

function hasConfiguredVoice(card: CharacterCard): boolean {
  const voice = card.voice;
  if (!voice || voice.enabled === false) return false;
  return Boolean(
    voice.voiceId?.trim() ||
      voice.refAudioPath?.trim() ||
      voice.profileId?.trim() ||
      voice.styleHint?.trim() ||
      (voice.emotionRefs && Object.keys(voice.emotionRefs).length > 0),
  );
}

const ttsProfileOptions = computed<InkSelectOption<string>[]>(() => [
  { value: '', label: '跟随全局默认语音方案' },
  ...(settings.ttsProfiles ?? []).map((profile) => ({
    value: profile.id,
    label: profile.name,
    subtitle: formatTtsBackendLabel(profile.backendType),
  })),
]);

const resolvedVoiceProfile = computed(() => {
  const draft = charDraft.value;
  const profiles = settings.ttsProfiles ?? [];
  if (draft?.voiceProfileId) {
    const selected = profiles.find((p) => p.id === draft.voiceProfileId);
    if (selected) return selected;
  }
  if (settings.activeTtsProfileId) {
    const active = profiles.find((p) => p.id === settings.activeTtsProfileId);
    if (active) return active;
  }
  return null;
});

const resolvedVoiceBackend = computed<TtsBackendType | null>(
  () => resolvedVoiceProfile.value?.backendType ?? null,
);

const isGptSovitsPrimary = computed(() => resolvedVoiceBackend.value === 'gptsovits');

function hasDraftGptSovitsFields(draft: CharacterDraft): boolean {
  return Boolean(
    draft.voiceRefAudioPath.trim() ||
      draft.voicePromptLang.trim() ||
      draft.voicePromptText.trim(),
  );
}

function hasDraftCloudVoiceId(draft: CharacterDraft): boolean {
  return Boolean(draft.voiceId.trim());
}

const voiceIdPlaceholder = computed(() => {
  if (resolvedVoiceBackend.value === 'openai_tts') return '例如：alloy / coral / nova';
  if (resolvedVoiceBackend.value === 'fish_audio') return 'Fish Audio reference_id';
  if (resolvedVoiceBackend.value === 'mimo_tts') return 'mimo_default / 冰糖 / 茉莉 或音色描述';
  if (resolvedVoiceBackend.value === 'minimax') return 'MiniMax voice_id';
  return '例如：alloy / Fish reference_id / MiniMax voice_id';
});

const dynamicSectionSummary = computed(() => {
  const draft = charDraft.value;
  if (!draft) return '';
  return draft.dynamicTags.trim() || draft.dynamicNatural.trim() ? '已配置' : '留空';
});

const voiceTuningSummary = computed(() => {
  const draft = charDraft.value;
  if (!draft) return '跟随方案默认';
  const parts: string[] = [];
  if (draft.voiceSpeed.trim()) parts.push(`语速 ${draft.voiceSpeed.trim()}x`);
  if (draft.voicePitch.trim()) parts.push(`音调 ${draft.voicePitch.trim()}`);
  if (draft.voiceStyleHint.trim()) parts.push('含表演风格');
  return parts.length > 0 ? parts.join(' · ') : '跟随方案默认';
});

watch(isGptSovitsPrimary, (isGpt) => {
  const draft = charDraft.value;
  if (!draft) return;
  if (isGpt ? hasDraftCloudVoiceId(draft) : hasDraftGptSovitsFields(draft)) {
    secondaryVoiceFieldsOpen.value = true;
  }
});

const emotionOptions: InkSelectOption<SpeechEmotion>[] = SPEECH_EMOTIONS.map((emotion) => ({
  value: emotion,
  label: formatSpeechEmotionLabel(emotion),
}));

const availableEmotionOptions = computed<InkSelectOption<SpeechEmotion>[]>(() => {
  const used = new Set(charDraft.value?.voiceEmotionRefs.map((row) => row.emotion) ?? []);
  return emotionOptions.filter((opt) => !used.has(opt.value));
});

function syncPendingEmotionSelection(): void {
  const remaining = availableEmotionOptions.value;
  if (remaining.length > 0 && !remaining.some((opt) => opt.value === pendingEmotionToAdd.value)) {
    pendingEmotionToAdd.value = remaining[0]!.value;
  }
}

function addEmotionRefRow(): void {
  const draft = charDraft.value;
  if (!draft) return;
  const target = pendingEmotionToAdd.value;
  if (draft.voiceEmotionRefs.some((row) => row.emotion === target)) return;
  draft.voiceEmotionRefs.push({
    emotion: target,
    voiceId: '',
    refAudioPath: '',
    promptText: '',
    promptLang: '',
    styleHint: '',
  });
  syncPendingEmotionSelection();
}

function removeEmotionRefRow(emotion: SpeechEmotion): void {
  const draft = charDraft.value;
  if (!draft) return;
  const idx = draft.voiceEmotionRefs.findIndex((row) => row.emotion === emotion);
  if (idx >= 0) {
    draft.voiceEmotionRefs.splice(idx, 1);
    syncPendingEmotionSelection();
  }
}

function buildVoiceConfigFromDraft(draft: CharacterDraft): CharacterVoiceConfig | undefined {
  const voiceId = draft.voiceId.trim();
  const refAudioPath = draft.voiceRefAudioPath.trim();
  const promptText = draft.voicePromptText.trim();
  const promptLang = draft.voicePromptLang.trim();
  const styleHint = draft.voiceStyleHint.trim();
  const profileId = draft.voiceProfileId.trim();
  const speedRaw = draft.voiceSpeed.trim();
  const pitchRaw = draft.voicePitch.trim();

  const emotionEntries: Array<[SpeechEmotion, CharacterEmotionVoiceOverride]> = [];
  for (const row of draft.voiceEmotionRefs) {
    const entry: CharacterEmotionVoiceOverride = {};
    if (row.voiceId.trim()) entry.voiceId = row.voiceId.trim();
    if (row.refAudioPath.trim()) entry.refAudioPath = row.refAudioPath.trim();
    if (row.promptText.trim()) entry.promptText = row.promptText.trim();
    if (row.promptLang.trim()) entry.promptLang = row.promptLang.trim();
    if (row.styleHint.trim()) entry.styleHint = row.styleHint.trim();
    if (Object.keys(entry).length > 0) {
      emotionEntries.push([row.emotion, entry]);
    }
  }

  const hasFields = Boolean(
    voiceId ||
      refAudioPath ||
      promptText ||
      promptLang ||
      styleHint ||
      profileId ||
      speedRaw ||
      pitchRaw ||
      emotionEntries.length > 0,
  );

  if (!hasFields && !draft.voiceEnabled) {
    return undefined;
  }

  const config: CharacterVoiceConfig = {
    enabled: draft.voiceEnabled,
    ...(profileId ? { profileId } : {}),
    ...(voiceId ? { voiceId } : {}),
    ...(refAudioPath ? { refAudioPath } : {}),
    ...(promptText ? { promptText } : {}),
    ...(promptLang ? { promptLang } : {}),
    ...(styleHint ? { styleHint } : {}),
  };

  if (speedRaw) {
    const speed = Number(speedRaw);
    if (Number.isFinite(speed)) {
      config.speed = Math.max(0.5, Math.min(2, speed));
    }
  }
  if (pitchRaw) {
    const pitch = Number(pitchRaw);
    if (Number.isFinite(pitch)) {
      config.pitch = Math.max(-12, Math.min(12, pitch));
    }
  }
  if (emotionEntries.length > 0) {
    config.emotionRefs = Object.fromEntries(emotionEntries) as Partial<
      Record<SpeechEmotion, CharacterEmotionVoiceOverride>
    >;
  }
  return config;
}

async function handlePreviewCharacterVoice(): Promise<void> {
  const draft = charDraft.value;
  if (!draft || voicePreviewing.value) return;
  voicePreviewing.value = true;
  try {
    const voice = buildVoiceConfigFromDraft(draft) ?? { enabled: true };
    const effectiveVoice: CharacterVoiceConfig = { ...voice, enabled: true };
    const result = await previewVoiceSample({
      profileId: draft.voiceProfileId || undefined,
      characterVoice: effectiveVoice,
      emotion: previewEmotion.value,
      text: `你好，我是${draft.name.trim() || '角色'}，这是声线试听。`,
    });
    toast.success(`角色声线试听开始（耗时 ${result.elapsedMs}ms）`);
  } catch (error) {
    if (!(error instanceof Error && error.name === 'AbortError')) {
      toast.error(`试听失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    voicePreviewing.value = false;
  }
}

function currentChatScopeId(): string {
  const ctx = tryGetStContext();
  return ctx ? getChatId(ctx) : '';
}

function closeEditor(): void {
  abortAllAiAssist();
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeAvatarGenToken = 0;
  avatarDirtyInDraft = false;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  avatarGenerating.value = false;
  refUploading.value = false;
  aiFillInput.value = '';
  charDraft.value = null;
  editorTab.value = 'appearance';
  dynamicSectionOpen.value = false;
  secondaryStaticOpen.value = false;
  secondaryDynamicOpen.value = false;
  secondaryVoiceFieldsOpen.value = false;
  voiceTuningOpen.value = false;
  emotionOverridesOpen.value = false;
  avatarPickerOpen.value = false;
  refPickerOpen.value = false;
}

function startCreateCharacter(): void {
  packFileLoadToken += 1;
  abortAllAiAssist();
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeAvatarGenToken = 0;
  avatarDirtyInDraft = false;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  avatarGenerating.value = false;
  refUploading.value = false;
  avatarPickerOpen.value = false;
  refPickerOpen.value = false;
  aiFillInput.value = '';
  editorTab.value = 'appearance';
  dynamicSectionOpen.value = false;
  secondaryStaticOpen.value = false;
  secondaryDynamicOpen.value = false;
  secondaryVoiceFieldsOpen.value = false;
  voiceTuningOpen.value = false;
  emotionOverridesOpen.value = false;
  previewEmotion.value = 'neutral';
  pendingEmotionToAdd.value = 'happy';
  charDraft.value = {
    id: createUid('char'),
    isNew: true,
    scope: activeScope.value,
    chatId: activeScope.value === 'chat' ? currentChatScopeId() : undefined,
    metadataRef: activeScope.value === 'chat' ? tryGetStContext()?.chatMetadata : undefined,
    name: '',
    qualifier: '',
    aliasesText: '',
    briefNote: '',
    staticTags: '',
    staticNatural: '',
    dynamicTags: '',
    dynamicNatural: '',
    hadVoice: false,
    voiceEnabled: false,
    voiceProfileId: '',
    voiceId: '',
    voiceRefAudioPath: '',
    voicePromptText: '',
    voicePromptLang: '',
    voiceSpeed: '',
    voicePitch: '',
    voiceStyleHint: '',
    voiceEmotionRefs: [],
  };
}

function startEditCharacter(card: CharacterCard): void {
  packFileLoadToken += 1;
  abortAllAiAssist();
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeAvatarGenToken = 0;
  avatarDirtyInDraft = false;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  avatarGenerating.value = false;
  refUploading.value = false;
  avatarPickerOpen.value = false;
  refPickerOpen.value = false;
  aiFillInput.value = '';
  const voice = card.voice;
  const emotionRefs: CharacterEmotionRefDraft[] = voice?.emotionRefs
    ? (Object.entries(voice.emotionRefs) as Array<[SpeechEmotion, CharacterEmotionVoiceOverride]>).map(
        ([emotion, entry]) => ({
          emotion,
          voiceId: entry.voiceId ?? '',
          refAudioPath: entry.refAudioPath ?? '',
          promptText: entry.promptText ?? '',
          promptLang: entry.promptLang ?? '',
          styleHint: entry.styleHint ?? '',
        }),
      )
    : [];
  editorTab.value = 'appearance';
  dynamicSectionOpen.value = hasDefaultDynamic(card);
  secondaryStaticOpen.value =
    activePromptMode.value === 'natural'
      ? Boolean(card.staticTraits.tags.trim())
      : Boolean(card.staticTraits.natural.trim());
  secondaryDynamicOpen.value =
    activePromptMode.value === 'natural'
      ? Boolean(card.defaultDynamic?.tags?.trim())
      : Boolean(card.defaultDynamic?.natural?.trim());
  voiceTuningOpen.value = false;
  emotionOverridesOpen.value = emotionRefs.length > 0;
  previewEmotion.value = 'neutral';
  const nextDraft: CharacterDraft = {
    id: card.id,
    isNew: false,
    scope: activeScope.value,
    chatId: activeScope.value === 'chat' ? currentChatScopeId() : undefined,
    metadataRef: activeScope.value === 'chat' ? tryGetStContext()?.chatMetadata : undefined,
    name: card.name,
    qualifier: card.qualifier ?? '',
    avatarImage: card.avatarImage,
    referenceImage: card.referenceImage,
    aliasesText: card.aliases.join(', '),
    briefNote: card.briefNote ?? '',
    staticTags: card.staticTraits.tags,
    staticNatural: card.staticTraits.natural,
    dynamicTags: card.defaultDynamic?.tags ?? '',
    dynamicNatural: card.defaultDynamic?.natural ?? '',
    hadVoice: Boolean(voice),
    voiceEnabled: voice ? voice.enabled !== false : false,
    voiceProfileId: voice?.profileId ?? '',
    voiceId: voice?.voiceId ?? '',
    voiceRefAudioPath: voice?.refAudioPath ?? '',
    voicePromptText: voice?.promptText ?? '',
    voicePromptLang: voice?.promptLang ?? '',
    voiceSpeed: voice?.speed !== undefined ? String(voice.speed) : '',
    voicePitch: voice?.pitch !== undefined ? String(voice.pitch) : '',
    voiceStyleHint: voice?.styleHint ?? '',
    voiceEmotionRefs: emotionRefs,
  };
  charDraft.value = nextDraft;
  secondaryVoiceFieldsOpen.value = isGptSovitsPrimary.value
    ? hasDraftCloudVoiceId(nextDraft)
    : hasDraftGptSovitsFields(nextDraft);
  syncPendingEmotionSelection();
}

async function handleAvatarFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file || !charDraft.value) return;

  const expectedId = charDraft.value.id;
  const token = bumpAvatarActionToken();
  activeAvatarUploadToken = token;
  avatarUploading.value = true;
  try {
    const path = await uploadLocalImageFile(file);
    if (charDraft.value?.id === expectedId && token === avatarActionToken) {
      setDraftAvatar(path);
      toast.success('头像已上传');
    }
  } catch (error) {
    if (charDraft.value?.id === expectedId && token === avatarActionToken) {
      toast.error(`上传失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (activeAvatarUploadToken === token) {
      avatarUploading.value = false;
    }
  }
}

function toggleAvatarPicker(): void {
  const next = !avatarPickerOpen.value;
  avatarPickerOpen.value = next;
  if (next) {
    refPickerOpen.value = false;
    if (!imageHistoryLoaded.value && !imageHistoryLoading.value) {
      void loadImageHistory().catch(() => {});
    }
  }
}

function pickAvatarFromHistory(path: string): void {
  if (!isServerImagePath(path)) {
    toast.error('图片路径无效');
    return;
  }
  bumpAvatarActionToken();
  setDraftAvatar(path);
  avatarPickerOpen.value = false;
}

async function handleGenerateDraftAvatar(): Promise<void> {
  const draft = charDraft.value;
  if (!draft || avatarUploading.value || isDraftAvatarGenerating.value) return;
  const cleanName = normalizeCharacterName(draft.name);
  if (!cleanName) {
    toast.warning('请先填写角色名称');
    return;
  }
  const cleanQualifier = normalizeCharacterQualifier(draft.qualifier);
  const dynTags = draft.dynamicTags.trim();
  const dynNatural = draft.dynamicNatural.trim();
  const previewCard: CharacterCard = {
    id: draft.id,
    name: cleanName,
    ...(cleanQualifier ? { qualifier: cleanQualifier } : {}),
    aliases: parseAliases(draft.aliasesText),
    ...(draft.briefNote.trim() ? { briefNote: draft.briefNote.trim() } : {}),
    staticTraits: {
      tags: draft.staticTags.trim(),
      natural: draft.staticNatural.trim(),
    },
    ...(dynTags || dynNatural
      ? {
          defaultDynamic: {
            ...(dynTags ? { tags: dynTags } : {}),
            ...(dynNatural ? { natural: dynNatural } : {}),
          },
        }
      : {}),
  };

  const expectedId = draft.id;
  const token = bumpAvatarActionToken();
  activeAvatarGenToken = token;
  avatarGenerating.value = true;
  try {
    const { path } = await generateCharacterAvatarImage(previewCard);
    if (charDraft.value?.id === expectedId && token === avatarActionToken) {
      setDraftAvatar(path);
      toast.success('已生成角色头像，点击保存以生效');
    }
  } catch (error) {
    if (
      charDraft.value?.id === expectedId &&
      token === avatarActionToken &&
      !(error instanceof Error && error.name === 'AbortError')
    ) {
      toast.error(`生成头像失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (activeAvatarGenToken === token) {
      avatarGenerating.value = false;
    }
  }
}

async function handleGenerateSavedAvatar(card: CharacterCard): Promise<void> {
  if (generatingAvatarIds.has(card.id)) return;
  const scope = activeScope.value;
  try {
    const result = await generateAndSaveCharacterAvatar(card.id, { scope });
    delete brokenAvatars[result.path];
    if (
      charDraft.value &&
      !charDraft.value.isNew &&
      charDraft.value.scope === scope &&
      charDraft.value.id === result.card.id &&
      !avatarDirtyInDraft &&
      !avatarUploading.value &&
      !avatarGenerating.value
    ) {
      const sameChat =
        scope !== 'chat' ||
        ((charDraft.value.chatId === undefined || currentChatScopeId() === charDraft.value.chatId) &&
          (charDraft.value.metadataRef === undefined ||
            tryGetStContext()?.chatMetadata === toRaw(charDraft.value.metadataRef)));
      if (sameChat) {
        setDraftAvatar(result.path, { markDirty: false });
      }
    }
    toast.success(`已更新「${result.card.name}」人物头像`);
  } catch (error) {
    if (!(error instanceof Error && error.name === 'AbortError')) {
      toast.error(`生成头像失败：${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function handleRefFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file || !charDraft.value) return;

  const expectedId = charDraft.value.id;
  const token = bumpRefActionToken();
  activeRefUploadToken = token;
  refUploading.value = true;
  try {
    const path = await uploadLocalImageFile(file);
    if (charDraft.value?.id === expectedId && token === refActionToken) {
      setDraftReferenceImage(path);
      toast.success('人物视觉基准图已上传');
    }
  } catch (error) {
    if (charDraft.value?.id === expectedId && token === refActionToken) {
      toast.error(`上传失败：${error instanceof Error ? error.message : String(error)}`);
    }
  } finally {
    if (activeRefUploadToken === token) {
      refUploading.value = false;
    }
  }
}

function toggleRefPicker(): void {
  const next = !refPickerOpen.value;
  refPickerOpen.value = next;
  if (next) {
    avatarPickerOpen.value = false;
    if (!imageHistoryLoaded.value && !imageHistoryLoading.value) {
      void loadImageHistory().catch(() => {});
    }
  }
}

function pickRefFromHistory(path: string): void {
  if (!isServerImagePath(path)) {
    toast.error('图片路径无效');
    return;
  }
  bumpRefActionToken();
  setDraftReferenceImage(path);
  refPickerOpen.value = false;
}

async function saveCharacterDraft(): Promise<void> {
  if (avatarUploading.value || refUploading.value || isDraftAvatarGenerating.value) return;
  const expectedDraft = charDraft.value;
  if (!expectedDraft) return;
  const draft = expectedDraft;

  if (
    draft.scope === 'chat' &&
    ((draft.chatId !== undefined && currentChatScopeId() !== draft.chatId) ||
      (draft.metadataRef !== undefined && tryGetStContext()?.chatMetadata !== toRaw(draft.metadataRef)))
  ) {
    closeEditor();
    toast.warning('当前聊天已切换，原聊天的角色草稿已取消保存，请在新聊天中重新编辑');
    return;
  }

  const cleanName = normalizeCharacterName(draft.name);
  if (!cleanName) {
    toast.warning('请填写角色名称');
    return;
  }
  const cleanQualifier = normalizeCharacterQualifier(draft.qualifier);

  const dynTags = draft.dynamicTags.trim();
  const dynNatural = draft.dynamicNatural.trim();
  const hasDyn = Boolean(dynTags || dynNatural);
  const briefNote = draft.briefNote.trim();
  const avatarImage =
    draft.avatarImage && isServerImagePath(draft.avatarImage) ? draft.avatarImage : undefined;
  const referenceImage =
    draft.referenceImage && isServerImagePath(draft.referenceImage)
      ? draft.referenceImage
      : undefined;

  const voiceConfig = buildVoiceConfigFromDraft(draft);

  const next: CharacterCard = {
    id: draft.id,
    name: cleanName,
    ...(cleanQualifier ? { qualifier: cleanQualifier } : {}),
    ...(avatarImage ? { avatarImage } : {}),
    ...(referenceImage ? { referenceImage } : {}),
    aliases: parseAliases(draft.aliasesText),
    ...(briefNote ? { briefNote } : {}),
    staticTraits: {
      tags: draft.staticTags.trim(),
      natural: draft.staticNatural.trim(),
    },
    ...(hasDyn
      ? {
          defaultDynamic: {
            ...(dynTags ? { tags: dynTags } : {}),
            ...(dynNatural ? { natural: dynNatural } : {}),
          },
        }
      : {}),
    ...(voiceConfig ? { voice: voiceConfig } : {}),
  };

  if (draft.scope === 'global') {
    const targetList = settings.globalCharacters;
    const previousList = [...targetList];
    const idx = targetList.findIndex((c) => c.id === next.id);
    if (idx >= 0) {
      targetList.splice(idx, 1, next);
    } else {
      targetList.push(next);
    }
    if (!persistSettings(toast)) {
      targetList.splice(0, targetList.length, ...previousList);
      return;
    }
    toast.success(`已保存「${formatCharacterRef(next)}」`);
  } else {
    const saved = await enqueueChatSettingsMutation(async (persistDirect) => {
      const sameChat = () =>
        (draft.chatId === undefined || currentChatScopeId() === draft.chatId) &&
        (draft.metadataRef === undefined ||
          tryGetStContext()?.chatMetadata === toRaw(draft.metadataRef));
      if (!sameChat()) {
        toast.warning('当前聊天已切换，已取消保存当前聊天角色');
        return false;
      }
      const previousChatSnapshot = [...chatSettings.characters];
      const idx = chatSettings.characters.findIndex((c) => c.id === next.id);
      if (idx >= 0) {
        chatSettings.characters.splice(idx, 1, next);
      } else {
        chatSettings.characters.push(next);
      }
      const token = ++chatCharacterMutationVersion;
      const ok = await persistDirect(toast);
      if (!ok) {
        if (token === chatCharacterMutationVersion && sameChat()) {
          chatSettings.characters.splice(
            0,
            chatSettings.characters.length,
            ...previousChatSnapshot,
          );
        }
        return false;
      }
      return true;
    });
    if (!saved) return;
    toast.success(`已保存「${formatCharacterRef(next)}」`);
  }

  if (charDraft.value === expectedDraft) {
    closeEditor();
  }
}

async function deleteCharacter(card: CharacterCard): Promise<void> {
  const scope = activeScope.value;
  const frozenChatId = scope === 'chat' ? currentChatScopeId() : undefined;
  const frozenMetadataRef = scope === 'chat' ? tryGetStContext()?.chatMetadata : undefined;
  const cardRef = formatCharacterRef(card);

  const accepted = await confirm({
    title: '删除角色卡',
    message: `确定删除「${cardRef}」吗？`,
    confirmText: '确认删除',
    danger: true,
  });
  if (!accepted) return;

  if (
    scope === 'chat' &&
    ((frozenChatId !== undefined && currentChatScopeId() !== frozenChatId) ||
      (frozenMetadataRef !== undefined &&
        tryGetStContext()?.chatMetadata !== toRaw(frozenMetadataRef)))
  ) {
    toast.warning('当前聊天已切换，已取消删除角色卡');
    return;
  }

  if (scope === 'global') {
    const targetList = settings.globalCharacters;
    const idx = targetList.findIndex((c) => c.id === card.id);
    if (idx < 0) return;
    const previousSnapshot = [...targetList];
    targetList.splice(idx, 1);
    if (!persistSettings(toast)) {
      settings.globalCharacters.splice(0, settings.globalCharacters.length, ...previousSnapshot);
      return;
    }
    if (charDraft.value?.id === card.id) {
      closeEditor();
    }
    toast.success(`已删除「${cardRef}」`);
  } else {
    const deleted = await enqueueChatSettingsMutation(async (persistDirect) => {
      const sameChat = () =>
        (frozenChatId === undefined || currentChatScopeId() === frozenChatId) &&
        (frozenMetadataRef === undefined ||
          tryGetStContext()?.chatMetadata === toRaw(frozenMetadataRef));
      if (!sameChat()) {
        toast.warning('当前聊天已切换，已取消删除角色卡');
        return false;
      }
      const idx = chatSettings.characters.findIndex((c) => c.id === card.id);
      if (idx < 0) return false;
      const previousSnapshot = [...chatSettings.characters];
      chatSettings.characters.splice(idx, 1);
      const token = ++chatCharacterMutationVersion;
      const ok = await persistDirect(toast);
      if (!ok) {
        if (token === chatCharacterMutationVersion && sameChat()) {
          chatSettings.characters.splice(0, chatSettings.characters.length, ...previousSnapshot);
        }
        return false;
      }
      return true;
    });
    if (!deleted) return;
    if (charDraft.value?.id === card.id) {
      closeEditor();
    }
    toast.success(`已删除「${cardRef}」`);
  }
}

onBeforeUnmount(() => {
  if (searchDebounceTimer !== null) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  packFileLoadToken += 1;
  abortAllAiAssist();
  bumpAvatarActionToken();
  bumpRefActionToken();
  activeAvatarUploadToken = 0;
  activeAvatarGenToken = 0;
  activeRefUploadToken = 0;
  avatarUploading.value = false;
  avatarGenerating.value = false;
  refUploading.value = false;
});
</script>

<template>
  <div class="ink-page" data-ink-page="characters">
    <template v-if="!charDraft">
      <header class="ink-page-header ink-char-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">角色卡</h2>
        </div>
        <div class="ink-page-actions ink-char-page-actions">
          <div class="ink-char-pack-tools">
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="import-char-pack"
              @click="packUploadInput?.click()"
            >
              <SvgIcon name="upload" :size="13" />
              <span>导入角色包</span>
            </InkButton>
            <input
              ref="packUploadInput"
              type="file"
              accept=".json,application/json"
              class="ink-sr-file-input"
              data-ink-input="char-pack-file"
              @change="handlePackFileChange"
            />
            <InkButton
              variant="ghost"
              size="sm"
              :disabled="currentList.length === 0"
              data-ink-action="export-char-pack"
              @click="handleExportCharacterPack"
            >
              <SvgIcon name="download" :size="13" />
              <span>导出角色包</span>
            </InkButton>
          </div>
          <div class="ink-char-primary-actions">
            <InkButton
              variant="secondary"
              size="sm"
              class="ink-char-ai-entry-btn"
              data-ink-action="open-batch-import"
              @click="openBatchImportModal"
            >
              <SvgIcon name="sparkles" :size="14" />
              <span>AI 批量导入</span>
            </InkButton>
            <InkButton
              variant="primary"
              size="sm"
              data-ink-action="add-character"
              @click="startCreateCharacter"
            >
              <SvgIcon name="plus" :size="14" />
              <span>新建角色</span>
            </InkButton>
          </div>
        </div>
      </header>

      <!-- Scope Switcher & Search Toolbar -->
      <div class="ink-char-toolbar">
        <div class="ink-section-head">
          <div class="ink-segmented" role="tablist" aria-label="角色作用域">
            <button
              type="button"
              role="tab"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': activeScope === 'global' }"
              :aria-selected="activeScope === 'global' ? 'true' : 'false'"
              data-ink-char-scope="global"
              @click="switchScope('global')"
            >
              <span>全局</span>
              <span class="ink-filter-count">({{ settings.globalCharacters.length }})</span>
            </button>
            <button
              type="button"
              role="tab"
              class="ink-segmented-btn"
              :class="{ 'ink-segmented-btn--active': activeScope === 'chat' }"
              :aria-selected="activeScope === 'chat' ? 'true' : 'false'"
              data-ink-char-scope="chat"
              @click="switchScope('chat')"
            >
              <span>当前聊天</span>
              <span class="ink-filter-count">({{ chatSettings.characters.length }})</span>
            </button>
          </div>

          <div v-if="currentList.length > 0" class="ink-char-search-wrap">
            <InkInput
              v-model="searchInput"
              size="sm"
              type="search"
              placeholder="搜索角色名 / 标注 / 别名 / 外貌…"
              data-ink-input="char-search"
              @enter="flushSearchNow"
            >
              <template #prefix>
                <SvgIcon name="search" :size="13" />
              </template>
              <template v-if="searchInput" #suffix>
                <button
                  type="button"
                  class="ink-char-search-clear"
                  aria-label="清空搜索"
                  data-ink-action="clear-char-search"
                  @click="clearSearch"
                >
                  <SvgIcon name="close" :size="12" />
                </button>
              </template>
            </InkInput>
          </div>
        </div>

        <!-- Qualifier Group Filter Chips -->
        <div
          v-if="currentList.length > 0 && qualifierGroups.length > 0"
          class="ink-char-chips"
          role="group"
          aria-label="按特殊标注筛选"
          data-ink-char-qualifier-filter
        >
          <button
            type="button"
            class="ink-char-chip"
            :class="{ 'ink-char-chip--active': selectedQualifierFilter === 'all' }"
            :aria-pressed="selectedQualifierFilter === 'all' ? 'true' : 'false'"
            data-ink-qualifier-chip="all"
            @click="selectedQualifierFilter = 'all'"
          >
            <span>全部</span>
            <span class="ink-filter-count">({{ currentList.length }})</span>
          </button>
          <button
            v-for="group in qualifierGroups"
            :key="group.qualifier || '__untagged__'"
            type="button"
            class="ink-char-chip"
            :class="{ 'ink-char-chip--active': selectedQualifierFilter === group.qualifier }"
            :aria-pressed="selectedQualifierFilter === group.qualifier ? 'true' : 'false'"
            :data-ink-qualifier-chip="group.qualifier"
            @click="selectedQualifierFilter = group.qualifier"
          >
            <span>{{ group.qualifier || '未标注' }}</span>
            <span class="ink-filter-count">({{ group.count }})</span>
          </button>
        </div>

        <!-- Current Chat Enabled Global Qualifier Groups Control Bar -->
        <div
          v-if="activeScope === 'chat' && settings.globalCharacters.length > 0"
          class="ink-char-global-filter-bar"
          data-ink-chat-global-qualifiers
        >
          <div class="ink-char-global-filter-head">
            <span class="ink-field-label">本聊天启用的全局标注组</span>
            <span class="ink-field-hint">
              {{
                isAllGlobalQualifiersEnabled
                  ? '当前全部启用；点选下方分组可仅启用所需世界观，降 Token 防串台'
                  : `已启用 ${chatSettings.enabledGlobalQualifiers?.length ?? 0} 个全局分组`
              }}
            </span>
          </div>
          <div class="ink-char-chips">
            <button
              type="button"
              class="ink-char-chip"
              :class="{ 'ink-char-chip--active': isAllGlobalQualifiersEnabled }"
              :disabled="updatingGlobalQualifiers"
              :aria-pressed="isAllGlobalQualifiersEnabled ? 'true' : 'false'"
              data-ink-global-qualifier-toggle="__all__"
              @click="applyEnabledGlobalQualifiers(undefined)"
            >
              全部启用
            </button>
            <button
              v-for="group in globalQualifierGroups"
              :key="group.qualifier || '__untagged__'"
              type="button"
              class="ink-char-chip"
              :class="{
                'ink-char-chip--active': isGlobalQualifierEnabled(group.qualifier),
                'ink-char-chip--muted': !isGlobalQualifierEnabled(group.qualifier),
              }"
              :disabled="updatingGlobalQualifiers"
              :aria-pressed="isGlobalQualifierEnabled(group.qualifier) ? 'true' : 'false'"
              :data-ink-global-qualifier-toggle="group.qualifier"
              @click="toggleChatGlobalQualifier(group.qualifier)"
            >
              <span>{{ group.qualifier || '未标注' }}</span>
              <span class="ink-filter-count">({{ group.count }})</span>
            </button>
          </div>
        </div>
      </div>

      <InkEmptyState
        v-if="currentList.length === 0"
        icon="user"
        :title="activeScope === 'global' ? '暂无全局角色' : '当前聊天暂无角色覆盖'"
        :description="activeScope === 'global' ? '记录常驻角色外貌，生图时以 @角色名 自动展开。' : '为当前聊天覆写或新增专属角色。'"
      >
        <InkButton variant="primary" size="sm" @click="startCreateCharacter">
          <SvgIcon name="plus" :size="14" />
          <span>新建角色</span>
        </InkButton>
        <InkButton variant="secondary" size="sm" @click="openBatchImportModal">
          <SvgIcon name="sparkles" :size="14" />
          <span>AI 批量导入</span>
        </InkButton>
      </InkEmptyState>

      <InkEmptyState
        v-else-if="filteredList.length === 0"
        icon="search"
        title="未找到匹配的角色"
        description="尝试调整搜索关键词或切换标注分组。"
      >
        <InkButton
          variant="secondary"
          size="sm"
          @click="clearSearch(); selectedQualifierFilter = 'all'"
        >
          重置筛选
        </InkButton>
      </InkEmptyState>

      <template v-else>
        <div class="ink-list">
          <div
            v-for="card in displayedList"
            :key="card.id"
            class="ink-list-row ink-char-list-row"
            :data-ink-char-id="card.id"
          >
            <div class="ink-char-avatar" data-ink-char-avatar>
              <img
                v-if="hasValidAvatar(card.avatarImage)"
                :src="card.avatarImage"
                :alt="card.name"
                loading="lazy"
                @error="markAvatarBroken(card.avatarImage)"
              />
              <SvgIcon v-else name="user" :size="18" />
            </div>

            <div class="ink-list-main">
              <div class="ink-list-title-line">
                <span class="ink-list-title">@{{ card.name }}</span>
                <span
                  v-if="card.qualifier"
                  class="ink-meta-tag ink-meta-tag--accent"
                  data-ink-char-qualifier-badge
                >
                  [{{ card.qualifier }}]
                </span>
                <span
                  v-if="isDuplicateUnqualified(card)"
                  class="ink-badge ink-badge--warning"
                  data-ink-char-dup-badge
                >
                  重名建议标注
                </span>
                <span
                  v-for="alias in card.aliases"
                  :key="alias"
                  class="ink-meta-tag"
                >
                  {{ alias }}
                </span>
                <span
                  v-if="hasDefaultDynamic(card)"
                  class="ink-meta-tag"
                >
                  含默认常服
                </span>
                <span
                  v-if="card.referenceImage"
                  class="ink-meta-tag"
                  data-ink-char-ref-badge
                >
                  含基准图
                </span>
                <span
                  v-if="hasConfiguredVoice(card)"
                  class="ink-meta-tag"
                  data-ink-char-voice-badge
                >
                  含声线
                </span>
              </div>
              <div class="ink-list-meta">
                <span v-if="card.briefNote">{{ card.briefNote }}</span>
                <span class="ink-list-mono">
                  {{ card.staticTraits.tags || card.staticTraits.natural || '未填外貌词' }}
                </span>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="secondary"
                size="sm"
                :loading="generatingAvatarIds.has(card.id)"
                :disabled="generatingAvatarIds.has(card.id)"
                data-ink-action="generate-saved-char-avatar"
                @click="handleGenerateSavedAvatar(card)"
              >
                <SvgIcon :name="card.avatarImage ? 'refresh' : 'sparkles'" :size="13" />
                <span>{{ card.avatarImage ? '重新生成' : 'AI 生成头像' }}</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="edit-character"
                @click="startEditCharacter(card)"
              >
                <SvgIcon name="edit" :size="13" />
                <span>编辑</span>
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                data-ink-action="delete-character"
                @click="deleteCharacter(card)"
              >
                <SvgIcon name="trash" :size="13" />
                <span>删除</span>
              </InkButton>
            </div>
          </div>
        </div>

        <div v-if="remainingCount > 0" class="ink-char-load-more">
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="load-more-chars"
            @click="visibleCount += PAGE_SIZE"
          >
            加载更多（剩余 {{ remainingCount }} 条）
          </InkButton>
        </div>
      </template>
    </template>

    <!-- Character Card Editor Sub-page -->
    <InkSubPage
      v-else
      :subtitle="charDraft.scope === 'global' ? '角色名录 · 全局' : '角色名录 · 当前聊天'"
      :title="`${charDraft.isNew ? '新建' : '编辑'}${charDraft.scope === 'global' ? '角色' : '当前聊天角色'}`"
      data-ink-editor="character"
      @back="closeEditor"
    >
      <!-- Editor Sub-Navigation Tabs -->
      <div
        class="ink-hub-subnav"
        role="tablist"
        aria-label="角色编辑分区"
        data-ink-char-editor-tabs
      >
        <button
          type="button"
          role="tab"
          class="ink-hub-subnav-btn"
          :class="{ 'ink-hub-subnav-btn--active': editorTab === 'appearance' }"
          :aria-selected="editorTab === 'appearance' ? 'true' : 'false'"
          data-ink-char-tab="appearance"
          @click="editorTab = 'appearance'"
        >
          <span>外貌与档案</span>
        </button>
        <button
          type="button"
          role="tab"
          class="ink-hub-subnav-btn"
          :class="{ 'ink-hub-subnav-btn--active': editorTab === 'voice' }"
          :aria-selected="editorTab === 'voice' ? 'true' : 'false'"
          data-ink-char-tab="voice"
          @click="editorTab = 'voice'"
        >
          <span>声线配音</span>
          <span
            v-if="charDraft.voiceEnabled"
            class="ink-badge ink-badge--success"
          >
            已启用
          </span>
        </button>
      </div>

      <!-- Tab 1: Appearance & Profile -->
      <template v-if="editorTab === 'appearance'">
        <!-- Editorial AI Quick-Fill Card -->
        <div class="ink-char-ai-fill" data-ink-char-ai-fill>
          <div class="ink-char-ai-fill-head">
            <span class="ink-char-ai-badge" aria-hidden="true">
              <SvgIcon name="wand" :size="13" />
            </span>
            <div class="ink-char-ai-fill-copy">
              <span class="ink-char-ai-fill-title">AI 设定速填</span>
              <span class="ink-char-ai-fill-hint">贴入中文外貌、角色卡片段或「作品名 角色名」，一键拆填档案</span>
            </div>
          </div>
          <div class="ink-char-ai-fill-row">
            <div class="ink-char-ai-fill-input">
              <InkInput
                v-model="aiFillInput"
                size="sm"
                placeholder="例如：葬送的芙莉莲 芙莉莲，或直接粘贴角色外貌设定…"
                :disabled="aiFilling"
                data-ink-input="char-ai-fill-input"
                @enter="handleAiFillCharacter"
              />
            </div>
            <InkButton
              :variant="aiFilling ? 'danger' : 'secondary'"
              size="sm"
              class="ink-char-ai-fill-btn"
              data-ink-action="char-ai-fill"
              @click="handleAiFillCharacter"
            >
              <SvgIcon :name="aiFilling ? 'close' : 'sparkles'" :size="13" />
              <span>{{ aiFilling ? '取消拆填' : 'AI 拆填' }}</span>
            </InkButton>
          </div>
        </div>

        <!-- Compact 2-Column Avatar + Reference Image Media Pair -->
        <div class="ink-char-media-pair">
          <!-- Avatar Card -->
          <div class="ink-char-media-card" data-ink-char-avatar-editor>
            <div class="ink-char-media-head">
              <span class="ink-field-label">头像</span>
            </div>
            <div class="ink-char-media-body">
              <div class="ink-media-thumb ink-media-thumb--avatar">
                <img
                  v-if="hasValidAvatar(charDraft.avatarImage)"
                  :src="charDraft.avatarImage"
                  :alt="charDraft.name || '角色头像'"
                  @error="markAvatarBroken(charDraft.avatarImage)"
                />
                <div v-else class="ink-media-thumb-empty">
                  <SvgIcon name="user" :size="20" />
                </div>
              </div>

              <div class="ink-char-media-actions">
                <InkButton
                  variant="secondary"
                  size="sm"
                  :loading="isDraftAvatarGenerating"
                  :disabled="avatarUploading || isDraftAvatarGenerating"
                  data-ink-action="generate-char-avatar"
                  @click="handleGenerateDraftAvatar"
                >
                  <SvgIcon :name="charDraft.avatarImage ? 'refresh' : 'sparkles'" :size="13" />
                  <span>{{ charDraft.avatarImage ? '重新生成' : 'AI 生成头像' }}</span>
                </InkButton>

                <InkButton
                  variant="secondary"
                  size="sm"
                  :loading="avatarUploading"
                  :disabled="isDraftAvatarGenerating"
                  data-ink-action="upload-char-avatar"
                  @click="avatarUploadInput?.click()"
                >
                  <SvgIcon name="upload" :size="13" />
                  <span>上传</span>
                </InkButton>
                <input
                  ref="avatarUploadInput"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  class="ink-sr-file-input"
                  data-ink-input="char-avatar-file"
                  @change="handleAvatarFileChange"
                />

                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="pick-char-avatar"
                  @click="toggleAvatarPicker"
                >
                  <SvgIcon name="image" :size="13" />
                  <span>画廊</span>
                </InkButton>

                <InkButton
                  v-if="charDraft.avatarImage"
                  variant="ghost"
                  size="sm"
                  icon-only
                  aria-label="移除头像"
                  title="移除头像"
                  data-ink-action="remove-char-avatar"
                  @click="removeDraftAvatar"
                >
                  <SvgIcon name="trash" :size="13" />
                </InkButton>
              </div>
            </div>
          </div>

          <!-- Visual Identity Reference Image Card -->
          <div class="ink-char-media-card" data-ink-char-ref-editor>
            <div class="ink-char-media-head">
              <span class="ink-field-label">人物视觉基准图</span>
              <span v-if="!charDraft.referenceImage" class="ink-field-hint">
                留空回退头像
              </span>
            </div>
            <div class="ink-char-media-body">
              <div class="ink-media-thumb ink-media-thumb--avatar">
                <img
                  v-if="hasValidAvatar(charDraft.referenceImage)"
                  :src="charDraft.referenceImage"
                  :alt="`${charDraft.name || '角色'}视觉基准图`"
                  @error="markAvatarBroken(charDraft.referenceImage)"
                />
                <div v-else class="ink-media-thumb-empty">
                  <SvgIcon name="image" :size="18" />
                </div>
              </div>

              <div class="ink-char-media-actions">
                <InkButton
                  variant="secondary"
                  size="sm"
                  :loading="refUploading"
                  data-ink-action="upload-char-ref"
                  @click="refUploadInput?.click()"
                >
                  <SvgIcon name="upload" :size="13" />
                  <span>上传</span>
                </InkButton>
                <input
                  ref="refUploadInput"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  class="ink-sr-file-input"
                  data-ink-input="char-ref-file"
                  @change="handleRefFileChange"
                />

                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="pick-char-ref"
                  @click="toggleRefPicker"
                >
                  <SvgIcon name="image" :size="13" />
                  <span>画廊</span>
                </InkButton>

                <InkButton
                  v-if="charDraft.referenceImage"
                  variant="ghost"
                  size="sm"
                  icon-only
                  aria-label="移除基准图"
                  title="移除基准图"
                  data-ink-action="remove-char-ref"
                  @click="removeDraftReferenceImage"
                >
                  <SvgIcon name="trash" :size="13" />
                </InkButton>
              </div>
            </div>
          </div>
        </div>

        <!-- Shared Gallery Picker Slot Below Media Pair -->
        <div
          v-if="avatarPickerOpen"
          class="ink-history-picker"
          data-ink-gallery-picker="char-avatar"
        >
          <div class="ink-char-picker-head">
            <span class="ink-field-label">从画廊选择头像</span>
            <InkButton
              variant="ghost"
              size="sm"
              icon-only
              aria-label="关闭头像画廊"
              @click="avatarPickerOpen = false"
            >
              <SvgIcon name="close" :size="13" />
            </InkButton>
          </div>
          <div v-if="imageHistoryLoading" class="ink-history-picker-empty">加载画廊中…</div>
          <div v-else-if="imageHistoryEntries.length === 0" class="ink-history-picker-empty">
            画廊暂无可用图片
          </div>
          <div v-else class="ink-history-picker-grid">
            <button
              v-for="entry in imageHistoryEntries"
              :key="entry.id"
              type="button"
              class="ink-history-picker-item"
              :class="{
                'ink-history-picker-item--selected': charDraft.avatarImage === entry.path,
              }"
              :data-ink-picker-entry-id="entry.id"
              @click="pickAvatarFromHistory(entry.path)"
            >
              <img :src="entry.path" :alt="entry.stylePresetName || '历史图'" loading="lazy" />
            </button>
          </div>
        </div>

        <div
          v-else-if="refPickerOpen"
          class="ink-history-picker"
          data-ink-gallery-picker="char-ref"
        >
          <div class="ink-char-picker-head">
            <span class="ink-field-label">从画廊选择人物视觉基准图</span>
            <InkButton
              variant="ghost"
              size="sm"
              icon-only
              aria-label="关闭基准图画廊"
              @click="refPickerOpen = false"
            >
              <SvgIcon name="close" :size="13" />
            </InkButton>
          </div>
          <div v-if="imageHistoryLoading" class="ink-history-picker-empty">加载画廊中…</div>
          <div v-else-if="imageHistoryEntries.length === 0" class="ink-history-picker-empty">
            画廊暂无可用图片
          </div>
          <div v-else class="ink-history-picker-grid">
            <button
              v-for="entry in imageHistoryEntries"
              :key="entry.id"
              type="button"
              class="ink-history-picker-item"
              :class="{
                'ink-history-picker-item--selected': charDraft.referenceImage === entry.path,
              }"
              :data-ink-ref-picker-entry-id="entry.id"
              @click="pickRefFromHistory(entry.path)"
            >
              <img :src="entry.path" :alt="entry.stylePresetName || '历史图'" loading="lazy" />
            </button>
          </div>
        </div>

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="charDraft.name"
            label="角色名"
            placeholder="例如：白露"
            data-ink-input="char-name"
          />
          <InkInput
            v-model="charDraft.qualifier"
            label="特殊标注（可选，防重名与分组）"
            placeholder="例如：原神 / 东方 / 少女期"
            data-ink-input="char-qualifier"
          />
        </div>

        <div class="ink-char-ref-preview" data-ink-char-ref-preview>
          <span class="ink-field-hint">引用标识：</span>
          <code class="ink-meta-tag ink-meta-tag--mono">{{ draftRefPreview }}</code>
        </div>

        <div
          v-if="draftDuplicateWarning"
          class="ink-quick-avatar-notice ink-char-dup-warning"
          role="status"
          data-ink-char-dup-warning
        >
          <SvgIcon name="info" :size="14" />
          <span>{{ draftDuplicateWarning }}</span>
        </div>

        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="charDraft.aliasesText"
            label="别名（逗号分隔）"
            placeholder="例如：小白, 露露"
            data-ink-input="char-aliases"
          />
          <InkInput
            v-model="charDraft.briefNote"
            label="身份备注（可选）"
            placeholder="例如：书店店主，仅给写词 LLM 参考"
            data-ink-input="char-brief"
          />
        </div>

        <!-- Static Traits (Prompt-Mode Adaptive) -->
        <div class="ink-editor-subblock">
          <div class="ink-char-static-head">
            <div>
              <h5 class="ink-editor-subtitle">固定外貌</h5>
              <span class="ink-field-hint">
                仅写发色、瞳色、体型等固定特征；勿写 solo、服装或固定表情（多人场景会冲突）
              </span>
            </div>
            <InkButton
              :variant="traitConverting ? 'danger' : 'ghost'"
              size="sm"
              data-ink-action="convert-char-traits"
              @click="handleConvertCharacterTraits"
            >
              <SvgIcon :name="traitConverting ? 'close' : 'swap'" :size="13" />
              <span>{{ traitConverting ? '取消转换' : 'AI 补全/互转另一侧' }}</span>
            </InkButton>
          </div>

          <div v-if="activePromptMode === 'hybrid'" class="ink-editor-grid ink-editor-grid--2">
            <InkTextarea
              v-model="charDraft.staticTags"
              label="标签（NAI / Anima）"
              :rows="3"
              monospace
              placeholder="1girl, silver long hair, amber eyes"
              data-ink-input="char-static-tags"
            />
            <InkTextarea
              v-model="charDraft.staticNatural"
              label="自然语言（留空回退标签）"
              :rows="3"
              placeholder="A young woman with long silver hair and amber eyes"
              data-ink-input="char-static-natural"
            />
          </div>

          <template v-else-if="activePromptMode === 'natural'">
            <InkTextarea
              v-model="charDraft.staticNatural"
              label="自然语言（当前方案主格式）"
              :rows="3"
              placeholder="A young woman with long silver hair and amber eyes"
              data-ink-input="char-static-natural"
            />
            <div class="ink-advanced-box" data-ink-char-static-secondary>
              <button
                type="button"
                class="ink-advanced-trigger"
                :aria-expanded="secondaryStaticOpen ? 'true' : 'false'"
                data-ink-action="toggle-char-static-secondary"
                @click="secondaryStaticOpen = !secondaryStaticOpen"
              >
                <span class="ink-advanced-trigger-main">
                  <span>标签（可选，切换 NAI / Anima 时使用）</span>
                  <span v-if="charDraft.staticTags.trim()" class="ink-meta-tag ink-meta-tag--accent">
                    已填写
                  </span>
                </span>
                <SvgIcon
                  name="chevron-down"
                  :size="15"
                  class="ink-collapse-chevron"
                  :class="{ 'ink-collapse-chevron--open': secondaryStaticOpen }"
                />
              </button>
              <div v-if="secondaryStaticOpen" class="ink-advanced-body">
                <InkTextarea
                  v-model="charDraft.staticTags"
                  label="标签（NAI / Anima）"
                  :rows="3"
                  monospace
                  placeholder="1girl, silver long hair, amber eyes"
                  data-ink-input="char-static-tags"
                />
              </div>
            </div>
          </template>

          <template v-else>
            <InkTextarea
              v-model="charDraft.staticTags"
              label="标签（NAI / Anima）"
              :rows="3"
              monospace
              placeholder="1girl, silver long hair, amber eyes"
              data-ink-input="char-static-tags"
            />
            <div class="ink-advanced-box" data-ink-char-static-secondary>
              <button
                type="button"
                class="ink-advanced-trigger"
                :aria-expanded="secondaryStaticOpen ? 'true' : 'false'"
                data-ink-action="toggle-char-static-secondary"
                @click="secondaryStaticOpen = !secondaryStaticOpen"
              >
                <span class="ink-advanced-trigger-main">
                  <span>自然语言（可选，留空自动回退标签）</span>
                  <span v-if="charDraft.staticNatural.trim()" class="ink-meta-tag ink-meta-tag--accent">
                    已填写
                  </span>
                </span>
                <SvgIcon
                  name="chevron-down"
                  :size="15"
                  class="ink-collapse-chevron"
                  :class="{ 'ink-collapse-chevron--open': secondaryStaticOpen }"
                />
              </button>
              <div v-if="secondaryStaticOpen" class="ink-advanced-body">
                <InkTextarea
                  v-model="charDraft.staticNatural"
                  label="自然语言（留空回退标签）"
                  :rows="3"
                  placeholder="A young woman with long silver hair and amber eyes"
                  data-ink-input="char-static-natural"
                />
              </div>
            </div>
          </template>
        </div>

        <!-- Optional Default Dynamic (Collapsible, Prompt-Mode Adaptive) -->
        <div class="ink-advanced-box" data-ink-char-dynamic-section>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="dynamicSectionOpen ? 'true' : 'false'"
            data-ink-action="toggle-char-dynamic-section"
            @click="dynamicSectionOpen = !dynamicSectionOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>默认常服（可选）</span>
              <span
                v-if="dynamicSectionSummary === '已配置'"
                class="ink-meta-tag ink-meta-tag--accent"
              >
                已配置
              </span>
              <span v-else class="ink-advanced-summary">留空</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': dynamicSectionOpen }"
            />
          </button>

          <div v-if="dynamicSectionOpen" class="ink-advanced-body">
            <div v-if="activePromptMode === 'hybrid'" class="ink-editor-grid ink-editor-grid--2">
              <InkTextarea
                v-model="charDraft.dynamicTags"
                label="标签"
                :rows="2"
                monospace
                placeholder="white knit sweater, pleated skirt"
                data-ink-input="char-dynamic-tags"
              />
              <InkTextarea
                v-model="charDraft.dynamicNatural"
                label="自然语言"
                :rows="2"
                placeholder="wearing a white knit sweater and pleated skirt"
                data-ink-input="char-dynamic-natural"
              />
            </div>

            <template v-else-if="activePromptMode === 'natural'">
              <InkTextarea
                v-model="charDraft.dynamicNatural"
                label="自然语言"
                :rows="2"
                placeholder="wearing a white knit sweater and pleated skirt"
                data-ink-input="char-dynamic-natural"
              />
              <div class="ink-advanced-box" data-ink-char-dynamic-secondary>
                <button
                  type="button"
                  class="ink-advanced-trigger"
                  :aria-expanded="secondaryDynamicOpen ? 'true' : 'false'"
                  data-ink-action="toggle-char-dynamic-secondary"
                  @click="secondaryDynamicOpen = !secondaryDynamicOpen"
                >
                  <span class="ink-advanced-trigger-main">
                    <span>常服标签（可选）</span>
                    <span v-if="charDraft.dynamicTags.trim()" class="ink-meta-tag ink-meta-tag--accent">
                      已填写
                    </span>
                  </span>
                  <SvgIcon
                    name="chevron-down"
                    :size="15"
                    class="ink-collapse-chevron"
                    :class="{ 'ink-collapse-chevron--open': secondaryDynamicOpen }"
                  />
                </button>
                <div v-if="secondaryDynamicOpen" class="ink-advanced-body">
                  <InkTextarea
                    v-model="charDraft.dynamicTags"
                    label="标签"
                    :rows="2"
                    monospace
                    placeholder="white knit sweater, pleated skirt"
                    data-ink-input="char-dynamic-tags"
                  />
                </div>
              </div>
            </template>

            <template v-else>
              <InkTextarea
                v-model="charDraft.dynamicTags"
                label="标签"
                :rows="2"
                monospace
                placeholder="white knit sweater, pleated skirt"
                data-ink-input="char-dynamic-tags"
              />
              <div class="ink-advanced-box" data-ink-char-dynamic-secondary>
                <button
                  type="button"
                  class="ink-advanced-trigger"
                  :aria-expanded="secondaryDynamicOpen ? 'true' : 'false'"
                  data-ink-action="toggle-char-dynamic-secondary"
                  @click="secondaryDynamicOpen = !secondaryDynamicOpen"
                >
                  <span class="ink-advanced-trigger-main">
                    <span>常服自然语言（可选，留空自动回退标签）</span>
                    <span v-if="charDraft.dynamicNatural.trim()" class="ink-meta-tag ink-meta-tag--accent">
                      已填写
                    </span>
                  </span>
                  <SvgIcon
                    name="chevron-down"
                    :size="15"
                    class="ink-collapse-chevron"
                    :class="{ 'ink-collapse-chevron--open': secondaryDynamicOpen }"
                  />
                </button>
                <div v-if="secondaryDynamicOpen" class="ink-advanced-body">
                  <InkTextarea
                    v-model="charDraft.dynamicNatural"
                    label="自然语言"
                    :rows="2"
                    placeholder="wearing a white knit sweater and pleated skirt"
                    data-ink-input="char-dynamic-natural"
                  />
                </div>
              </div>
            </template>
          </div>
        </div>
      </template>

      <!-- Tab 2: Voice (TTS) Config -->
      <div
        v-else
        class="ink-char-voice-body"
        data-ink-char-voice-section
        data-ink-char-voice-body
      >
        <div class="ink-card-group">
          <div class="ink-setting-row">
            <InkSwitch
              v-model="charDraft.voiceEnabled"
              label="启用角色独立声线"
              description="关闭时该角色回退使用全局语音方案默认音色"
              data-ink-switch="char-voice-enabled"
            />
          </div>

          <div class="ink-setting-row ink-setting-row--stack">
            <InkSelect
              :model-value="charDraft.voiceProfileId"
              :options="ttsProfileOptions"
              label="指定语音方案（可选）"
              data-ink-select="char-voice-profile"
              @update:model-value="(val) => { if (charDraft) charDraft.voiceProfileId = String(val); }"
            />
            <div class="ink-voice-subpage-note">
              <span class="ink-meta-tag">
                {{
                  resolvedVoiceBackend
                    ? `当前生效后端：${formatTtsBackendLabel(resolvedVoiceBackend)}`
                    : '尚未配置语音方案'
                }}
              </span>
              <span v-if="resolvedVoiceProfile" class="ink-field-hint">
                方案「{{ resolvedVoiceProfile.name }}」
              </span>
            </div>
          </div>
        </div>

        <!-- Core Voice Fields Filtered by Resolved TTS Backend -->
        <template v-if="isGptSovitsPrimary">
          <div class="ink-editor-grid ink-editor-grid--2">
            <InkInput
              v-model="charDraft.voiceRefAudioPath"
              label="参考音频路径（GPT-SoVITS）"
              placeholder="/path/to/character_neutral.wav"
              data-ink-input="char-voice-ref-audio"
            />
            <InkInput
              v-model="charDraft.voicePromptLang"
              label="参考语种（GPT-SoVITS）"
              placeholder="zh / ja / en"
              data-ink-input="char-voice-prompt-lang"
            />
          </div>
          <InkInput
            v-model="charDraft.voicePromptText"
            label="参考音频文本（GPT-SoVITS）"
            placeholder="参考音频对应的逐字台词"
            data-ink-input="char-voice-prompt-text"
          />
        </template>

        <template v-else>
          <InkInput
            v-model="charDraft.voiceId"
            label="音色 ID（云端 TTS）"
            :placeholder="voiceIdPlaceholder"
            data-ink-input="char-voice-id"
          />
        </template>

        <!-- Voice Preview Row -->
        <div class="ink-char-voice-preview">
          <div class="ink-char-voice-preview-select">
            <InkSelect
              :model-value="previewEmotion"
              :options="emotionOptions"
              size="sm"
              label="试听情绪"
              data-ink-select="char-voice-preview-emotion"
              @update:model-value="(val) => { previewEmotion = val as SpeechEmotion; }"
            />
          </div>
          <InkButton
            variant="secondary"
            size="sm"
            :loading="voicePreviewing"
            data-ink-action="preview-char-voice"
            @click="handlePreviewCharacterVoice"
          >
            <SvgIcon name="play" :size="13" />
            <span>试听角色声线</span>
          </InkButton>
        </div>

        <!-- Secondary Backend Fields (Collapsible, Auto-open when populated) -->
        <div class="ink-advanced-box" data-ink-char-voice-secondary>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="secondaryVoiceFieldsOpen ? 'true' : 'false'"
            data-ink-action="toggle-char-voice-secondary"
            @click="secondaryVoiceFieldsOpen = !secondaryVoiceFieldsOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>
                {{
                  isGptSovitsPrimary
                    ? '云端音色 ID（切换云端后端时备用）'
                    : 'GPT-SoVITS 参考音频参数（本地后端用）'
                }}
              </span>
              <span
                v-if="
                  isGptSovitsPrimary
                    ? hasDraftCloudVoiceId(charDraft)
                    : hasDraftGptSovitsFields(charDraft)
                "
                class="ink-meta-tag ink-meta-tag--accent"
              >
                已填写
              </span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': secondaryVoiceFieldsOpen }"
            />
          </button>

          <div v-if="secondaryVoiceFieldsOpen" class="ink-advanced-body">
            <template v-if="isGptSovitsPrimary">
              <InkInput
                v-model="charDraft.voiceId"
                label="音色 ID（云端 TTS 用）"
                placeholder="例如：alloy / Fish reference_id / MiniMax voice_id"
                data-ink-input="char-voice-id"
              />
            </template>
            <template v-else>
              <div class="ink-editor-grid ink-editor-grid--2">
                <InkInput
                  v-model="charDraft.voiceRefAudioPath"
                  label="参考音频路径（GPT-SoVITS 用）"
                  placeholder="/path/to/character_neutral.wav"
                  data-ink-input="char-voice-ref-audio"
                />
                <InkInput
                  v-model="charDraft.voicePromptLang"
                  label="参考语种（GPT-SoVITS 用）"
                  placeholder="zh / ja / en"
                  data-ink-input="char-voice-prompt-lang"
                />
              </div>
              <InkInput
                v-model="charDraft.voicePromptText"
                label="参考音频文本（GPT-SoVITS 用）"
                placeholder="参考音频对应的逐字台词"
                data-ink-input="char-voice-prompt-text"
              />
            </template>
          </div>
        </div>

        <!-- Speed / Pitch / Style Hint (Collapsible) -->
        <div class="ink-advanced-box" data-ink-char-voice-tuning>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="voiceTuningOpen ? 'true' : 'false'"
            data-ink-action="toggle-char-voice-tuning"
            @click="voiceTuningOpen = !voiceTuningOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>语速 / 音调 / 表演风格提示</span>
              <span class="ink-advanced-summary">{{ voiceTuningSummary }}</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': voiceTuningOpen }"
            />
          </button>

          <div v-if="voiceTuningOpen" class="ink-advanced-body">
            <div class="ink-editor-grid ink-editor-grid--2">
              <InkInput
                v-model="charDraft.voiceSpeed"
                type="number"
                label="语速覆写 (0.5 – 2.0)"
                placeholder="留空跟随方案"
                :min="0.5"
                :max="2"
                step="0.05"
                data-ink-input="char-voice-speed"
              />
              <InkInput
                v-model="charDraft.voicePitch"
                type="number"
                label="音调覆写 (-12 – 12)"
                placeholder="留空跟随方案"
                :min="-12"
                :max="12"
                step="1"
                data-ink-input="char-voice-pitch"
              />
            </div>
            <InkInput
              v-model="charDraft.voiceStyleHint"
              label="表演风格提示 (styleHint)"
              placeholder="例如：轻柔克制、语速偏缓"
              data-ink-input="char-voice-style-hint"
            />
          </div>
        </div>

        <!-- Per-Emotion Voice / Ref Overrides (Collapsible, Open when populated) -->
        <div class="ink-advanced-box" data-ink-char-emotion-refs>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="emotionOverridesOpen ? 'true' : 'false'"
            data-ink-action="toggle-char-emotion-refs"
            @click="emotionOverridesOpen = !emotionOverridesOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>按情绪覆写音色 / 参考音频</span>
              <span
                v-if="charDraft.voiceEmotionRefs.length > 0"
                class="ink-meta-tag ink-meta-tag--accent"
              >
                已配置 {{ charDraft.voiceEmotionRefs.length }} 项
              </span>
              <span v-else class="ink-advanced-summary">未配置</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': emotionOverridesOpen }"
            />
          </button>

          <div v-if="emotionOverridesOpen" class="ink-advanced-body">
            <div class="ink-section-head">
              <span class="ink-field-hint">
                为特定情绪单独指定云端音色 ID 或 GPT-SoVITS 参考音频
              </span>
              <div v-if="availableEmotionOptions.length > 0" class="ink-char-emotion-add-row">
                <InkSelect
                  :model-value="pendingEmotionToAdd"
                  :options="availableEmotionOptions"
                  size="sm"
                  data-ink-select="char-emotion-add"
                  @update:model-value="(val) => { pendingEmotionToAdd = val as SpeechEmotion; }"
                />
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="add-emotion-ref"
                  @click="addEmotionRefRow"
                >
                  <SvgIcon name="plus" :size="13" />
                  <span>添加情绪</span>
                </InkButton>
              </div>
            </div>

            <div
              v-for="row in charDraft.voiceEmotionRefs"
              :key="row.emotion"
              class="ink-char-emotion-row"
              :data-ink-char-emotion-ref="row.emotion"
            >
              <div class="ink-char-emotion-row-head">
                <span class="ink-meta-tag ink-meta-tag--accent">
                  {{ formatSpeechEmotionLabel(row.emotion) }}
                </span>
                <InkButton
                  variant="ghost"
                  size="sm"
                  data-ink-action="remove-emotion-ref"
                  @click="removeEmotionRefRow(row.emotion)"
                >
                  <SvgIcon name="trash" :size="12" />
                  <span>移除</span>
                </InkButton>
              </div>
              <div class="ink-editor-grid ink-editor-grid--2">
                <InkInput
                  v-model="row.voiceId"
                  size="sm"
                  label="音色 ID（可选）"
                  placeholder="覆盖云端音色 ID"
                  :data-ink-input="`char-emotion-voice-${row.emotion}`"
                />
                <InkInput
                  v-model="row.refAudioPath"
                  size="sm"
                  label="参考音频路径（可选）"
                  placeholder="/path/to/emotion_ref.wav"
                  :data-ink-input="`char-emotion-ref-${row.emotion}`"
                />
              </div>
              <div class="ink-editor-grid ink-editor-grid--2">
                <InkInput
                  v-model="row.promptText"
                  size="sm"
                  label="参考文本（可选）"
                  placeholder="该情绪参考音频台词"
                  :data-ink-input="`char-emotion-prompt-${row.emotion}`"
                />
                <InkInput
                  v-model="row.styleHint"
                  size="sm"
                  label="表演风格提示（可选）"
                  placeholder="该情绪专属表演风格"
                  :data-ink-input="`char-emotion-style-${row.emotion}`"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="closeEditor">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          :disabled="avatarUploading || refUploading || aiFilling || traitConverting"
          data-ink-action="save-character"
          @click="saveCharacterDraft"
        >
          保存
        </InkButton>
      </template>
    </InkSubPage>

    <CharacterBatchImportModal
      v-model:open="batchImportOpen"
      :initial-scope="activeScope"
      :initial-step="batchImportStep"
      :initial-candidates="batchImportCandidates"
      :initial-source-kind="batchImportSourceKind"
      @imported="handleBatchImported"
    />
  </div>
</template>
