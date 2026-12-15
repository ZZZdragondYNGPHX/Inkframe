<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import type { ThemeMode } from '../core/types';
import { tryGetStContext } from '../st/context';
import type { STContext } from '../st/types';
import { pruneImageHistory } from '../state/imageHistory';
import { notifyFloorRefresh, refreshBranchImpacts } from '../state/pipeline';
import {
  chatSettings,
  exportSettings,
  importSettings,
  settings,
} from '../state/settings';
import { cancelVoiceTasks } from '../state/voicePipeline';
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
  copyTextToClipboard,
  downloadJsonFile,
  formatBackendLabel,
  persistChatSettings,
  persistSettings,
  uiState,
} from './uiState';

const toast = useToast();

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

type TriState = 'inherit' | 'on' | 'off';

const TRI_STATE_OPTIONS: ReadonlyArray<{ value: TriState; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'on', label: '强制开启' },
  { value: 'off', label: '强制关闭' },
];

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: 'auto', label: '跟随酒馆' },
  { value: 'dark', label: '暗墨' },
  { value: 'light', label: '暖纸' },
];

const HISTORY_LIMIT_OPTIONS: readonly number[] = [200, 500, 1000, 2000];

function overrideToTriState(value: boolean | undefined): TriState {
  if (value === true) return 'on';
  if (value === false) return 'off';
  return 'inherit';
}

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

async function handleAutoSelectOverride(state: TriState): Promise<void> {
  if (state === 'inherit') {
    delete chatSettings.autoSelectOverride;
  } else {
    chatSettings.autoSelectOverride = state === 'on';
  }
  await persistChatSettings(toast);
}

function handleAutoGenerateGlobalChange(checked: boolean): void {
  updateGlobalSetting('autoGenerateAfterPrompt', checked);
}

async function handleAutoGenerateOverride(state: TriState): Promise<void> {
  if (state === 'inherit') {
    delete chatSettings.autoGenerateOverride;
  } else {
    chatSettings.autoGenerateOverride = state === 'on';
  }
  await persistChatSettings(toast);
}

function handleContinuityGlobalChange(checked: boolean): void {
  if (!updateGlobalSetting('continuityEnabled', checked)) return;
  refreshBranchImpacts();
  notifyFloorRefresh();
}

async function handleContinuityOverride(state: TriState): Promise<void> {
  if (state === 'inherit') {
    delete chatSettings.continuityOverride;
  } else {
    chatSettings.continuityOverride = state === 'on';
  }
  await persistChatSettings(toast);
  refreshBranchImpacts();
  notifyFloorRefresh();
}

function handleDirectorCoordsDefaultChange(checked: boolean): void {
  updateGlobalSetting('directorUseCoordsByDefault', checked);
}

function handleAutoAttachCharacterRefsChange(checked: boolean): void {
  updateGlobalSetting('autoAttachCharacterRefs', checked);
}

function handleTtsEnabledChange(checked: boolean): void {
  if (!updateGlobalSetting('ttsEnabled', checked)) return;
  if (!checked) {
    cancelVoiceTasks();
  }
}

function handleTtsAutoPlayChange(checked: boolean): void {
  updateGlobalSetting('ttsAutoPlayOnAssistantMessage', checked);
}

function openVoiceSettingsTab(): void {
  uiState.activeTab = 'voice';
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
      subtitle="通用设置"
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
          <h2 class="ink-page-title">通用设置</h2>
        </div>
      </header>

    <!-- 1. Default Switching -->
    <section class="ink-section ink-section--flush">
      <div class="ink-section-head">
        <h3 class="ink-section-title">默认配置</h3>
      </div>
      <p class="ink-field-hint">
        设为全局默认方案；单次生成可在划选栏临时切换，不影响此处配置。
      </p>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkSelect
          :model-value="settings.activeLlmConnectionId"
          :options="llmConnectionOptions"
          label="生图提示词 LLM"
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
          data-ink-select="default-voice-llm"
          @update:model-value="handleVoiceLlmChange"
        />
        <InkSelect
          :model-value="effectiveActiveProfileValue"
          :options="illustrationProfileOptions"
          label="默认单图方案"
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
          :placeholder="
            comicProfileOptions.length === 0
              ? '请先新建漫画方案'
              : '选择漫画方案…'
          "
          empty-text="请先新建漫画方案"
          data-ink-select="default-comic-profile"
          @update:model-value="handleComicProfileChange"
        />
      </div>
    </section>

    <!-- 2. Automation -->
    <section class="ink-section">
      <h3 class="ink-section-title">自动化</h3>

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
        <div class="ink-setting-info">
          <span class="ink-setting-label">本聊 · 自动写词</span>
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
          <span class="ink-setting-label">本聊 · 自动生图</span>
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
        <InkSwitch
          :model-value="settings.ttsEnabled ?? true"
          label="启用语音配音"
          description="开启楼层配音工作台入口"
          data-ink-switch="settings-tts-enabled"
          @update:model-value="handleTtsEnabledChange"
        />
      </div>

      <div class="ink-setting-row">
        <InkSwitch
          :model-value="Boolean(settings.ttsAutoPlayOnAssistantMessage)"
          label="AI 回复后自动朗读"
          description="仅朗读已准备配音剧本的楼层（需配置语音方案）"
          data-ink-switch="settings-tts-auto-play"
          @update:model-value="handleTtsAutoPlayChange"
        />
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">详细语音方案与缓存</span>
          <span class="ink-setting-desc">管理音色方案、GAL/有声剧模式与本机音频缓存</span>
        </div>
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="goto-voice-tab"
          @click="openVoiceSettingsTab"
        >
          <SvgIcon name="headphones" :size="13" />
          <span>语音配音设置</span>
        </InkButton>
      </div>
    </section>

    <!-- 2b. V2 Visual Continuity & Director Stage -->
    <section class="ink-section" data-ink-section="v2-director">
      <h3 class="ink-section-title">视觉连续性</h3>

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
        <div class="ink-setting-info">
          <span class="ink-setting-label">本聊 · 视觉账本</span>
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
    </section>

    <!-- 3. Context & Gallery Cache -->
    <section class="ink-section">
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
    </section>

    <!-- 4. Appearance -->
    <section class="ink-section">
      <h3 class="ink-section-title">外观</h3>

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
    </section>

    <!-- 5. Config Import / Export -->
    <section class="ink-section">
      <div class="ink-section-head">
        <h3 class="ink-section-title">配置备份</h3>
        <span class="ink-field-hint">不含本机密钥</span>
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
    </section>
    </template>
  </div>
</template>
