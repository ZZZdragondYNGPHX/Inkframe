<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { FloorStageStyle, ThemeMode, TtsReadingMode, TtsScriptMode } from '../core/types';
import { tryGetStContext } from '../st/context';
import type { STContext } from '../st/types';
import { pruneImageHistory } from '../state/imageHistory';
import { notifyFloorRefresh, refreshBranchImpacts } from '../state/pipeline';
import { imageSecretKey, llmSecretKey, ttsSecretKey } from '../state/pipelineContract';
import {
  chatSettings,
  exportSettings,
  importSettings,
  readVerifiedConnectionSecret,
  settings,
} from '../state/settings';
import { setThemeMode } from './shadow';
import {
  InkButton,
  InkSelect,
  InkSubPage,
  InkSwitch,
  InkTextarea,
  SvgIcon,
  useToast,
} from './components';
import type { InkSelectOption } from './components';
import {
  buildVoiceLlmConnectionOptions,
  commitChatOverrides,
  copyTextToClipboard,
  downloadJsonFile,
  formatBackendLabel,
  formatTtsBackendLabel,
  navigateSettings,
  persistSettings,
  type SettingsTabId,
} from './uiState';

const toast = useToast();

type SettingsViewTab = 'global' | 'chat' | 'appearance';
const activeView = ref<SettingsViewTab>('global');

const importPanelOpen = ref(false);
const importJsonText = ref('');
const importFileInput = ref<HTMLInputElement | null>(null);
let importFileToken = 0;

function openImportPanel(): void {
  importFileToken += 1;
  importPanelOpen.value = true;
}

function closeImportPanel(): void {
  importFileToken += 1;
  importPanelOpen.value = false;
  importJsonText.value = '';
}

onBeforeUnmount(() => {
  importFileToken += 1;
});

// ============================================================================
// Pipeline Overview Options & Diagnostics
// ============================================================================

const llmConnectionOptions = computed<InkSelectOption<string>[]>(() =>
  settings.llmConnections.map((conn) => ({
    value: conn.id,
    label: conn.name,
    subtitle: conn.mode === 'st_main' ? '跟随酒馆主 API' : conn.model || conn.baseUrl,
  })),
);

const voiceLlmConnectionOptions = computed<InkSelectOption<string>[]>(() =>
  buildVoiceLlmConnectionOptions(settings.llmConnections, settings.activeLlmConnectionId),
);

const illustrationProfileOptions = computed<InkSelectOption<string>[]>(() =>
  settings.profiles
    .filter((profile) => profile.mode === 'illustration')
    .map((profile) => ({
      value: profile.id,
      label: profile.name,
      subtitle: formatBackendLabel(profile.backendType),
      thumbnail: profile.coverImage,
    })),
);

const comicProfileOptions = computed<InkSelectOption<string>[]>(() =>
  settings.profiles
    .filter((profile) => profile.mode === 'comic')
    .map((profile) => ({
      value: profile.id,
      label: profile.name,
      subtitle: formatBackendLabel(profile.backendType),
      thumbnail: profile.coverImage,
    })),
);

const ttsProfileOptions = computed<InkSelectOption<string>[]>(() =>
  (settings.ttsProfiles ?? []).map((profile) => ({
    value: profile.id,
    label: profile.name,
    subtitle: formatTtsBackendLabel(profile.backendType),
  })),
);

const effectiveActiveProfileValue = computed<string>(() =>
  settings.activeProfileId &&
  settings.profiles.some(
    (p) => p.id === settings.activeProfileId && p.mode === 'illustration',
  )
    ? settings.activeProfileId
    : '',
);

const effectiveComicProfileValue = computed<string>(() =>
  settings.comicProfileId &&
  settings.profiles.some((p) => p.id === settings.comicProfileId && p.mode === 'comic')
    ? settings.comicProfileId
    : '',
);

const effectiveActiveTtsProfileValue = computed<string>(() =>
  settings.activeTtsProfileId &&
  (settings.ttsProfiles ?? []).some((p) => p.id === settings.activeTtsProfileId)
    ? settings.activeTtsProfileId
    : '',
);

function hasVerifiedSecret(key: string): boolean {
  try {
    return Boolean(readVerifiedConnectionSecret(key, settings));
  } catch {
    return false;
  }
}

interface PipelineIssue {
  message: string;
  actionLabel: string;
  targetTab: SettingsTabId;
  targetSubTab?: string;
}

const pipelineIssues = computed<PipelineIssue[]>(() => {
  const issues: PipelineIssue[] = [];

  const activeLlm = settings.llmConnections.find((c) => c.id === settings.activeLlmConnectionId);
  if (!activeLlm) {
    issues.push({
      message: '尚未配置生图提示词 LLM 连接',
      actionLabel: '去配置',
      targetTab: 'connections',
      targetSubTab: 'llm',
    });
  } else if (
    activeLlm.mode === 'custom' &&
    !hasVerifiedSecret(llmSecretKey(activeLlm.id))
  ) {
    issues.push({
      message: `生图 LLM「${activeLlm.name}」缺少本机密钥`,
      actionLabel: '去填写',
      targetTab: 'connections',
      targetSubTab: 'llm',
    });
  }

  const activeProfile = settings.profiles.find(
    (p) => p.id === settings.activeProfileId && p.mode === 'illustration',
  );
  if (!activeProfile) {
    issues.push({
      message: '尚未选择默认单图方案',
      actionLabel: '去配置',
      targetTab: 'profiles',
      targetSubTab: 'profiles',
    });
  } else if (!activeProfile.connectionId) {
    issues.push({
      message: `默认单图方案「${activeProfile.name}」未绑定生图连接`,
      actionLabel: '去绑定',
      targetTab: 'profiles',
      targetSubTab: 'profiles',
    });
  } else {
    const imgConn = settings.imageConnections.find((c) => c.id === activeProfile.connectionId);
    if (!imgConn) {
      issues.push({
        message: `单图方案「${activeProfile.name}」绑定的连接不存在`,
        actionLabel: '去检查',
        targetTab: 'connections',
        targetSubTab: 'image',
      });
    } else if (
      imgConn.type !== 'comfyui' &&
      !hasVerifiedSecret(imageSecretKey(imgConn.type, imgConn.id))
    ) {
      issues.push({
        message: `生图连接「${imgConn.name}」缺少本机密钥`,
        actionLabel: '去填写',
        targetTab: 'connections',
        targetSubTab: 'image',
      });
    }
  }

  if (settings.ttsEnabled !== false && effectiveActiveTtsProfileValue.value) {
    const ttsProfile = (settings.ttsProfiles ?? []).find(
      (p) => p.id === effectiveActiveTtsProfileValue.value,
    );
    if (ttsProfile?.connectionId) {
      const ttsConn = (settings.ttsConnections ?? []).find(
        (c) => c.id === ttsProfile.connectionId,
      );
      if (
        ttsConn &&
        ttsConn.type !== 'gptsovits' &&
        ttsConn.type !== 'openai_tts' &&
        !hasVerifiedSecret(ttsSecretKey(ttsConn.type, ttsConn.id))
      ) {
        issues.push({
          message: `语音连接「${ttsConn.name}」缺少本机密钥`,
          actionLabel: '去填写',
          targetTab: 'connections',
          targetSubTab: 'tts',
        });
      }
    }
  }

  return issues;
});

const primaryPipelineIssue = computed<PipelineIssue | null>(() => pipelineIssues.value[0] ?? null);

function handleFixPipelineIssue(issue: PipelineIssue): void {
  navigateSettings(issue.targetTab, issue.targetSubTab);
}

// ============================================================================
// Constants & Summaries
// ============================================================================

type TriState = 'inherit' | 'on' | 'off';
type ChatReadingChoice = 'inherit' | TtsReadingMode;
type ChatScriptChoice = 'inherit' | TtsScriptMode;

const TRI_STATE_OPTIONS: ReadonlyArray<{ value: TriState; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'on', label: '强制开启' },
  { value: 'off', label: '强制关闭' },
];

const CHAT_READING_OPTIONS: ReadonlyArray<{ value: ChatReadingChoice; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'audiobook', label: '有声剧' },
  { value: 'gal', label: 'GAL 模式' },
];

const CHAT_SCRIPT_OPTIONS: ReadonlyArray<{ value: ChatScriptChoice; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'rule', label: '极速规则' },
  { value: 'director', label: 'LLM 导演' },
];

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: 'auto', label: '跟随酒馆' },
  { value: 'dark', label: '深色' },
  { value: 'light', label: '浅色' },
];

const FLOOR_STAGE_STYLE_OPTIONS: ReadonlyArray<{ value: FloorStageStyle; label: string }> = [
  { value: 'auto', label: '跟随主题' },
  { value: 'paper', label: '暖纸轻小说' },
  { value: 'dark', label: '暗墨书卷' },
];

const HISTORY_LIMIT_OPTIONS: readonly number[] = [200, 500, 1000, 2000];

const voiceStatusSummary = computed(() => {
  if (settings.ttsEnabled === false) {
    return '已关闭 · 楼层配音入口已隐藏';
  }
  const modeLabel = (settings.ttsReadingMode ?? 'audiobook') === 'gal' ? 'GAL 模式' : '有声剧';
  const autoPlayLabel = settings.ttsAutoPlayOnAssistantMessage ? ' · 回复后自动朗读' : '';
  return `已启用 · ${modeLabel}${autoPlayLabel}`;
});

const activeChatOverrideCount = computed(() => {
  let count = 0;
  if (chatSettings.autoSelectOverride !== undefined) count += 1;
  if (chatSettings.autoGenerateOverride !== undefined) count += 1;
  if (chatSettings.continuityOverride !== undefined) count += 1;
  if (chatSettings.ttsReadingModeOverride !== undefined) count += 1;
  if (chatSettings.ttsScriptModeOverride !== undefined) count += 1;
  if (chatSettings.autoTtsOverride !== undefined) count += 1;
  return count;
});

function overrideToTriState(value: boolean | undefined): TriState {
  if (value === true) return 'on';
  if (value === false) return 'off';
  return 'inherit';
}

// ============================================================================
// Global Settings Handlers (All via persistSettings with rollback)
// ============================================================================

function updateGlobalSetting<K extends keyof typeof settings>(
  key: K,
  value: (typeof settings)[K],
): boolean {
  const hadKey = Object.hasOwn(settings, key);
  const previous = settings[key];
  settings[key] = value;
  if (!persistSettings(toast)) {
    if (hadKey) {
      settings[key] = previous;
    } else {
      delete settings[key];
    }
    return false;
  }
  return true;
}

function handleActiveLlmChange(value: string | number): void {
  updateGlobalSetting('activeLlmConnectionId', String(value));
}

function handleVoiceLlmChange(value: string | number): void {
  updateGlobalSetting('voiceLlmConnectionId', String(value));
}

function handleActiveProfileChange(value: string | number): void {
  updateGlobalSetting('activeProfileId', String(value));
}

function handleComicProfileChange(value: string | number): void {
  updateGlobalSetting('comicProfileId', String(value));
}

function handleActiveTtsProfileChange(value: string | number): void {
  updateGlobalSetting('activeTtsProfileId', String(value));
}

function handleAutoSelectGlobalChange(checked: boolean): void {
  updateGlobalSetting('autoSelectOnAssistantMessage', checked);
}

function handleAutoSelectMaxChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const next = Math.max(1, Math.min(5, Number(input.value) || 2));
  if (!updateGlobalSetting('autoSelectMaxSentences', next)) {
    input.value = String(settings.autoSelectMaxSentences);
  }
}

function handleAutoGenerateGlobalChange(checked: boolean): void {
  updateGlobalSetting('autoGenerateAfterPrompt', checked);
}

function handleContinuityGlobalChange(checked: boolean): void {
  if (!updateGlobalSetting('continuityEnabled', checked)) return;
  refreshBranchImpacts();
  notifyFloorRefresh();
}

function handleDirectorCoordsDefaultChange(checked: boolean): void {
  updateGlobalSetting('directorUseCoordsByDefault', checked);
}

function handleAutoAttachCharacterRefsChange(checked: boolean): void {
  updateGlobalSetting('autoAttachCharacterRefs', checked);
}

function openVoiceSettingsTab(): void {
  navigateSettings('voice');
}

function openVoiceStrategyTab(): void {
  navigateSettings('voice', 'strategy');
}

function handleContextMessagesChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const next = Math.max(0, Math.min(5, Number(input.value) || 0));
  if (!updateGlobalSetting('contextPreviousMessages', next)) {
    input.value = String(settings.contextPreviousMessages);
  }
}

async function handleHistoryLimitChange(limit: number): Promise<void> {
  if (!updateGlobalSetting('imageHistoryLimit', limit)) return;
  try {
    await pruneImageHistory(settings.imageHistoryLimit);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '更新画廊缓存失败');
  }
}

function handleThemeChange(mode: ThemeMode): void {
  if (!updateGlobalSetting('theme', mode)) return;
  setThemeMode(mode);
}

function handleFloatingBallChange(checked: boolean): void {
  updateGlobalSetting('showFloatingBall', checked);
}

function handleFloorStageEnabledChange(checked: boolean): void {
  if (!updateGlobalSetting('floorStageEnabled', checked)) return;
  notifyFloorRefresh();
}

function handleFloorStageTheaterDefaultChange(checked: boolean): void {
  if (!updateGlobalSetting('floorStageTheaterByDefault', checked)) return;
  notifyFloorRefresh();
}

function handleFloorStageStyleChange(style: FloorStageStyle): void {
  if (!updateGlobalSetting('floorStageStyle', style)) return;
  notifyFloorRefresh();
}

// ============================================================================
// Per-Chat Override Handlers (Single Source of Truth via commitChatOverrides)
// ============================================================================

async function handleAutoSelectOverride(state: TriState): Promise<void> {
  await commitChatOverrides(
    { autoSelectOverride: state === 'inherit' ? undefined : state === 'on' },
    toast,
  );
}

async function handleAutoGenerateOverride(state: TriState): Promise<void> {
  await commitChatOverrides(
    { autoGenerateOverride: state === 'inherit' ? undefined : state === 'on' },
    toast,
  );
}

async function handleContinuityOverride(state: TriState): Promise<void> {
  await commitChatOverrides(
    { continuityOverride: state === 'inherit' ? undefined : state === 'on' },
    toast,
    {
      onCommitted: () => {
        refreshBranchImpacts();
        notifyFloorRefresh();
      },
    },
  );
}

async function handleChatReadingModeOverride(choice: ChatReadingChoice): Promise<void> {
  await commitChatOverrides(
    { ttsReadingModeOverride: choice === 'inherit' ? undefined : choice },
    toast,
  );
}

async function handleChatScriptModeOverride(choice: ChatScriptChoice): Promise<void> {
  await commitChatOverrides(
    { ttsScriptModeOverride: choice === 'inherit' ? undefined : choice },
    toast,
  );
}

async function handleAutoTtsOverride(state: TriState): Promise<void> {
  await commitChatOverrides(
    { autoTtsOverride: state === 'inherit' ? undefined : state === 'on' },
    toast,
  );
}

async function handleResetAllChatOverrides(): Promise<void> {
  await commitChatOverrides(
    {
      autoSelectOverride: undefined,
      autoGenerateOverride: undefined,
      continuityOverride: undefined,
      ttsReadingModeOverride: undefined,
      ttsScriptModeOverride: undefined,
      autoTtsOverride: undefined,
    },
    toast,
    {
      onCommitted: (committedFields) => {
        if (committedFields.includes('continuityOverride')) {
          refreshBranchImpacts();
          notifyFloorRefresh();
        }
      },
    },
  );
}

// ============================================================================
// Backup: Export / Copy / Import JSON
// ============================================================================

async function handleExportConfig(): Promise<void> {
  try {
    const json = exportSettings();
    const downloaded = downloadJsonFile('sceneweave-settings.json', json);
    if (downloaded) {
      toast.success('已导出配置（不含密钥）');
    } else {
      const copied = await copyTextToClipboard(json);
      if (copied) toast.success('已复制配置 JSON（不含密钥）');
      else toast.error('导出失败');
    }
  } catch (error) {
    toast.error(`导出失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleCopyConfigJson(): Promise<void> {
  try {
    const json = exportSettings();
    const copied = await copyTextToClipboard(json);
    if (copied) toast.success('已复制配置 JSON（不含密钥）');
    else toast.error('复制失败');
  } catch (error) {
    toast.error(`导出失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

function applyImportJson(raw: string): void {
  const trimmed = raw.trim();
  if (!trimmed) {
    toast.warning('请先粘贴或选择配置 JSON');
    return;
  }
  try {
    const stContext = tryGetStContext();
    const targetContext: STContext = stContext ?? { extensionSettings: {} };
    importSettings(trimmed, targetContext);
    setThemeMode(settings.theme);
    toast.success('已导入配置');
    closeImportPanel();
  } catch (error) {
    toast.error(`导入配置失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const token = ++importFileToken;
  try {
    const content = await file.text();
    if (token !== importFileToken || !importPanelOpen.value) return;
    applyImportJson(content);
  } catch {
    if (token !== importFileToken || !importPanelOpen.value) return;
    toast.error('读取文件失败');
  }
}
</script>

<template>
  <div class="ink-page" data-ink-page="settings">
    <InkSubPage
      v-if="importPanelOpen"
      subtitle="总览与通用"
      title="导入全局配置"
      data-ink-import-settings-panel
      @back="closeImportPanel"
    >
      <template #actions>
        <InkButton variant="secondary" size="sm" @click="importFileInput?.click()">
          <SvgIcon name="upload" :size="13" />
          <span>选择 JSON 文件</span>
        </InkButton>
        <input
          ref="importFileInput"
          type="file"
          accept=".json,application/json"
          class="ink-sr-file-input"
          @change="handleImportFile"
        />
      </template>

      <InkTextarea
        v-model="importJsonText"
        label="粘贴配置 JSON"
        monospace
        :rows="8"
        placeholder='{"version": 1, ...}'
        data-ink-input="import-settings-json"
      />

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="closeImportPanel">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="confirm-import-settings"
          @click="applyImportJson(importJsonText)"
        >
          确认导入
        </InkButton>
      </template>
    </InkSubPage>

    <template v-else>
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">总览与通用</h2>
        </div>
      </header>

      <!-- Top Part: Current Pipeline Overview Card -->
      <section class="ink-overview-card" data-ink-overview-card>
        <div class="ink-overview-head">
          <h3 class="ink-overview-title">当前流水线</h3>
          <span class="ink-overview-hint">全局默认生效，划选栏单次切换不影响此处</span>
        </div>

        <div class="ink-overview-grid">
          <InkSelect
            :model-value="settings.activeLlmConnectionId"
            :options="llmConnectionOptions"
            label="生图提示词 LLM"
            size="sm"
            :placeholder="
              settings.llmConnections.length === 0
                ? '请先新增 LLM 连接'
                : '选择生图提示词 LLM…'
            "
            empty-text="请先新增 LLM 连接"
            data-ink-select="default-llm"
            @update:model-value="handleActiveLlmChange"
          />
          <InkSelect
            :model-value="settings.voiceLlmConnectionId ?? ''"
            :options="voiceLlmConnectionOptions"
            label="语音导演 LLM"
            size="sm"
            data-ink-select="default-voice-llm"
            @update:model-value="handleVoiceLlmChange"
          />
          <InkSelect
            :model-value="effectiveActiveProfileValue"
            :options="illustrationProfileOptions"
            label="默认单图方案"
            size="sm"
            :placeholder="
              illustrationProfileOptions.length === 0
                ? '请先新建单图方案'
                : '选择单图方案…'
            "
            empty-text="请先新建单图方案"
            data-ink-select="default-profile"
            @update:model-value="handleActiveProfileChange"
          />
          <InkSelect
            :model-value="effectiveComicProfileValue"
            :options="comicProfileOptions"
            label="默认漫画方案"
            size="sm"
            :placeholder="
              comicProfileOptions.length === 0
                ? '请先新建漫画方案'
                : '选择漫画方案…'
            "
            empty-text="请先新建漫画方案"
            data-ink-select="default-comic-profile"
            @update:model-value="handleComicProfileChange"
          />
          <InkSelect
            :model-value="effectiveActiveTtsProfileValue"
            :options="ttsProfileOptions"
            label="默认语音方案"
            size="sm"
            :placeholder="
              ttsProfileOptions.length === 0
                ? '请先新建语音方案'
                : '选择语音方案…'
            "
            empty-text="请先新建语音方案"
            data-ink-select="default-tts-profile"
            @update:model-value="handleActiveTtsProfileChange"
          />
        </div>

        <div v-if="primaryPipelineIssue" class="ink-overview-alert" data-ink-overview-alert>
          <span class="ink-overview-alert-main">
            <SvgIcon name="alert" :size="14" class="ink-overview-alert-icon" />
            <span>
              {{ primaryPipelineIssue.message }}
              <template v-if="pipelineIssues.length > 1">
                （共 {{ pipelineIssues.length }} 项待完善）
              </template>
            </span>
          </span>
          <InkButton
            variant="secondary"
            size="sm"
            data-ink-action="goto-pipeline-fix"
            @click="handleFixPipelineIssue(primaryPipelineIssue)"
          >
            {{ primaryPipelineIssue.actionLabel }}
          </InkButton>
        </div>
      </section>

      <!-- Bottom Part: Segmented View Switcher (3 Lightweight Views) -->
      <div class="ink-settings-view-bar" data-ink-settings-view-bar>
        <div class="ink-segmented" role="tablist" aria-label="通用设置视图">
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': activeView === 'global' }"
            :aria-selected="activeView === 'global' ? 'true' : 'false'"
            data-ink-settings-view="global"
            @click="activeView = 'global'"
          >
            全局设置
          </button>
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': activeView === 'chat' }"
            :aria-selected="activeView === 'chat' ? 'true' : 'false'"
            data-ink-settings-view="chat"
            @click="activeView = 'chat'"
          >
            <span>当前聊天覆盖</span>
            <span v-if="activeChatOverrideCount > 0" class="ink-meta-tag ink-meta-tag--accent">
              {{ activeChatOverrideCount }}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': activeView === 'appearance' }"
            :aria-selected="activeView === 'appearance' ? 'true' : 'false'"
            data-ink-settings-view="appearance"
            @click="activeView = 'appearance'"
          >
            外观与备份
          </button>
        </div>
      </div>

      <!-- View 1: Global Settings -->
      <div v-if="activeView === 'global'" class="ink-settings-view-stack">
        <section class="ink-card-group-block" data-ink-section="v2-director">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">生图与连续性</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.autoSelectOnAssistantMessage"
                label="回复后自动写词"
                data-ink-switch="auto-select-global"
                @update:model-value="handleAutoSelectGlobalChange"
              />
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">单楼选句上限</span>
              </div>
              <div class="ink-range-wrap">
                <input
                  type="range"
                  class="ink-range"
                  min="1"
                  max="5"
                  step="1"
                  :value="settings.autoSelectMaxSentences"
                  aria-label="单楼选句上限"
                  data-ink-range="auto-select-max"
                  @input="handleAutoSelectMaxChange"
                />
                <span class="ink-range-value">{{ settings.autoSelectMaxSentences }} 句</span>
              </div>
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.autoGenerateAfterPrompt"
                label="写词后自动生图"
                description="关闭时仅生成草稿"
                data-ink-switch="auto-generate-global"
                @update:model-value="handleAutoGenerateGlobalChange"
              />
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">上下文楼数</span>
                <span class="ink-setting-desc">0 为仅读本楼</span>
              </div>
              <div class="ink-range-wrap">
                <input
                  type="range"
                  class="ink-range"
                  min="0"
                  max="5"
                  step="1"
                  :value="settings.contextPreviousMessages"
                  aria-label="上下文楼数"
                  data-ink-range="context-messages"
                  @input="handleContextMessagesChange"
                />
                <span class="ink-range-value">{{ settings.contextPreviousMessages }} 楼</span>
              </div>
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.continuityEnabled ?? true"
                label="视觉账本联动"
                description="追踪服装与场景变化，前文改写或切分支时自动标出受影响插画"
                data-ink-switch="continuity-enabled"
                @update:model-value="handleContinuityGlobalChange"
              />
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.directorUseCoordsByDefault ?? true"
                label="默认启用角色坐标"
                description="方案未单独指定时，自动为支持坐标的后端注入站位"
                data-ink-switch="director-coords-default"
                @update:model-value="handleDirectorCoordsDefaultChange"
              />
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="Boolean(settings.autoAttachCharacterRefs)"
                label="自动挂载角色参考图"
                description="部分后端参考图额外计费，按需开启"
                data-ink-switch="auto-attach-char-refs"
                @update:model-value="handleAutoAttachCharacterRefsChange"
              />
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">画廊缓存上限</span>
                <span class="ink-setting-desc">超出时优先淘汰未收藏</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="画廊缓存上限">
                <button
                  v-for="limit in HISTORY_LIMIT_OPTIONS"
                  :key="limit"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': settings.imageHistoryLimit === limit }"
                  :data-ink-history-limit="limit"
                  @click="handleHistoryLimitChange(limit)"
                >
                  {{ limit }} 张
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">语音快捷入口</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">语音配音</span>
                <span class="ink-setting-desc">{{ voiceStatusSummary }}</span>
              </div>
              <InkButton
                variant="secondary"
                size="sm"
                data-ink-action="goto-voice-tab"
                @click="openVoiceSettingsTab"
              >
                <SvgIcon name="headphones" :size="13" />
                <span>前往语音配音</span>
              </InkButton>
            </div>
          </div>
        </section>
      </div>

      <!-- View 2: Current Chat Overrides -->
      <div v-else-if="activeView === 'chat'" class="ink-settings-view-stack">
        <div class="ink-chat-override-note">
          <span class="ink-field-hint">覆盖仅作用于当前聊天会话，默认跟随全局。</span>
          <InkButton
            v-if="activeChatOverrideCount > 0"
            variant="ghost"
            size="sm"
            data-ink-action="reset-chat-overrides"
            @click="handleResetAllChatOverrides"
          >
            全部恢复全局
          </InkButton>
        </div>

        <section class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">生图与连续性覆盖</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 自动写词</span>
                <span class="ink-setting-desc">
                  当前全局：{{ settings.autoSelectOnAssistantMessage ? '开启' : '关闭' }}
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊自动写词">
                <button
                  v-for="item in TRI_STATE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      overrideToTriState(chatSettings.autoSelectOverride) === item.value,
                  }"
                  :data-ink-auto-select-override="item.value"
                  @click="handleAutoSelectOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 自动生图</span>
                <span class="ink-setting-desc">
                  当前全局：{{ settings.autoGenerateAfterPrompt ? '开启' : '关闭' }}
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊自动生图">
                <button
                  v-for="item in TRI_STATE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      overrideToTriState(chatSettings.autoGenerateOverride) === item.value,
                  }"
                  :data-ink-auto-generate-override="item.value"
                  @click="handleAutoGenerateOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 视觉账本</span>
                <span class="ink-setting-desc">
                  当前全局：{{ (settings.continuityEnabled ?? true) ? '开启' : '关闭' }}
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊视觉账本">
                <button
                  v-for="item in TRI_STATE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      overrideToTriState(chatSettings.continuityOverride) === item.value,
                  }"
                  :data-ink-continuity-override="item.value"
                  @click="handleContinuityOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">语音配音覆盖</h3>
            <InkButton
              variant="ghost"
              size="sm"
              data-ink-action="goto-voice-strategy"
              @click="openVoiceStrategyTab"
            >
              <span>语音策略设置</span>
              <SvgIcon name="chevron-right" :size="13" />
            </InkButton>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 朗读模式</span>
                <span class="ink-setting-desc">
                  当前全局：{{ (settings.ttsReadingMode ?? 'audiobook') === 'gal' ? 'GAL 模式' : '有声剧' }}
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊朗读模式">
                <button
                  v-for="item in CHAT_READING_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      (chatSettings.ttsReadingModeOverride ?? 'inherit') === item.value,
                  }"
                  :data-ink-chat-reading-mode="item.value"
                  @click="handleChatReadingModeOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 剧本切分</span>
                <span class="ink-setting-desc">
                  当前全局：{{ (settings.ttsScriptMode ?? 'rule') === 'director' ? 'LLM 导演' : '极速规则' }}
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊剧本切分">
                <button
                  v-for="item in CHAT_SCRIPT_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      (chatSettings.ttsScriptModeOverride ?? 'inherit') === item.value,
                  }"
                  :data-ink-chat-script-mode="item.value"
                  @click="handleChatScriptModeOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">本聊 · 自动朗读</span>
                <span class="ink-setting-desc">
                  当前全局：{{ settings.ttsAutoPlayOnAssistantMessage ? '开启' : '关闭' }}
                </span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="本聊自动朗读">
                <button
                  v-for="item in TRI_STATE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active':
                      overrideToTriState(chatSettings.autoTtsOverride) === item.value,
                  }"
                  :data-ink-auto-tts-override="item.value"
                  @click="handleAutoTtsOverride(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- View 3: Appearance & Backup -->
      <div v-else class="ink-settings-view-stack">
        <section class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">外观</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">界面主题</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="界面主题">
                <button
                  v-for="item in THEME_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{ 'ink-segmented-btn--active': settings.theme === item.value }"
                  :data-ink-theme-btn="item.value"
                  @click="handleThemeChange(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.showFloatingBall"
                label="显示悬浮球"
                data-ink-switch="floating-ball"
                @update:model-value="handleFloatingBallChange"
              />
            </div>
          </div>
        </section>

        <section class="ink-card-group-block" data-ink-section="floor-stage">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">楼层舞台</h3>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <InkSwitch
                :model-value="settings.floorStageEnabled ?? true"
                label="启用楼层舞台覆盖层"
                description="在楼层内以轻小说绘本 / 配音剧场呈现正文与插画，随时可切回原文"
                data-ink-switch="floor-stage-enabled"
                @update:model-value="handleFloorStageEnabledChange"
              />
            </div>

            <div class="ink-setting-row">
              <InkSwitch
                :model-value="Boolean(settings.floorStageTheaterByDefault)"
                label="默认进入剧场视图"
                description="开启后所有楼层默认展示配音剧场；关闭时仅在已有剧本或手动切换时进入剧场"
                :disabled="settings.floorStageEnabled === false"
                data-ink-switch="floor-stage-theater-default"
                @update:model-value="handleFloorStageTheaterDefaultChange"
              />
            </div>

            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">楼层舞台风格</span>
              </div>
              <div class="ink-segmented" role="radiogroup" aria-label="楼层舞台风格">
                <button
                  v-for="item in FLOOR_STAGE_STYLE_OPTIONS"
                  :key="item.value"
                  type="button"
                  class="ink-segmented-btn"
                  :class="{
                    'ink-segmented-btn--active': (settings.floorStageStyle ?? 'auto') === item.value,
                  }"
                  :data-ink-floor-stage-style="item.value"
                  @click="handleFloorStageStyleChange(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="ink-card-group-block">
          <div class="ink-card-group-head">
            <h3 class="ink-card-group-title">配置备份</h3>
            <span class="ink-field-hint">不含本机密钥</span>
          </div>
          <div class="ink-card-group">
            <div class="ink-setting-row">
              <div class="ink-setting-info">
                <span class="ink-setting-label">全局配置 JSON</span>
                <span class="ink-setting-desc">导出或迁移设置，API 密钥仅保留在当前设备</span>
              </div>
              <div class="ink-page-actions">
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="export-settings"
                  @click="handleExportConfig"
                >
                  <SvgIcon name="download" :size="14" />
                  <span>导出 JSON</span>
                </InkButton>
                <InkButton
                  variant="ghost"
                  size="sm"
                  data-ink-action="copy-settings-json"
                  @click="handleCopyConfigJson"
                >
                  <SvgIcon name="copy" :size="14" />
                  <span>复制 JSON</span>
                </InkButton>
                <InkButton
                  variant="secondary"
                  size="sm"
                  data-ink-action="toggle-import-settings"
                  @click="openImportPanel"
                >
                  <SvgIcon name="upload" :size="14" />
                  <span>导入 JSON</span>
                </InkButton>
              </div>
            </div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
