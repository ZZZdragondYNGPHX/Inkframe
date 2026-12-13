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
  copyTextToClipboard,
  downloadJsonFile,
  persistChatSettings,
  persistSettings,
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

const profileOptions = computed<InkSelectOption<string>[]>(() =>
  settings.profiles.map((profile) => ({
    value: profile.id,
    label: profile.name,
    subtitle:
      profile.backendType === 'nai'
        ? 'NovelAI'
        : profile.backendType === 'openai'
          ? 'OpenAI 兼容'
          : 'ComfyUI',
  })),
);

const comicProfileOptions = computed<InkSelectOption<string>[]>(() => [
  {
    value: '',
    label: '同图片方案',
  },
  ...profileOptions.value,
]);

const effectiveComicProfileValue = computed<string>(() =>
  settings.comicProfileId && settings.profiles.some((p) => p.id === settings.comicProfileId)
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

function handleActiveLlmChange(value: string | number): void {
  settings.activeLlmConnectionId = String(value);
  persistSettings(toast);
}

function handleActiveProfileChange(value: string | number): void {
  settings.activeProfileId = String(value);
  persistSettings(toast);
}

function handleComicProfileChange(value: string | number): void {
  settings.comicProfileId = String(value);
  persistSettings(toast);
}

function handleAutoSelectGlobalChange(checked: boolean): void {
  settings.autoSelectOnAssistantMessage = checked;
  persistSettings(toast);
}

function handleAutoSelectMaxChange(event: Event): void {
  const next = Math.max(1, Math.min(5, Number((event.target as HTMLInputElement).value) || 2));
  settings.autoSelectMaxSentences = next;
  persistSettings(toast);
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
  settings.autoGenerateAfterPrompt = checked;
  persistSettings(toast);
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
  settings.continuityEnabled = checked;
  persistSettings(toast);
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
  settings.directorUseCoordsByDefault = checked;
  persistSettings(toast);
}

function handleAutoAttachCharacterRefsChange(checked: boolean): void {
  settings.autoAttachCharacterRefs = checked;
  persistSettings(toast);
}

function handleContextMessagesChange(event: Event): void {
  const next = Math.max(0, Math.min(5, Number((event.target as HTMLInputElement).value) || 0));
  settings.contextPreviousMessages = next;
  persistSettings(toast);
}

async function handleHistoryLimitChange(limit: number): Promise<void> {
  const previous = settings.imageHistoryLimit;
  settings.imageHistoryLimit = limit;
  if (!persistSettings(toast)) {
    settings.imageHistoryLimit = previous;
    return;
  }
  try {
    await pruneImageHistory(settings.imageHistoryLimit);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '更新画廊缓存失败');
  }
}

function handleThemeChange(mode: ThemeMode): void {
  settings.theme = mode;
  setThemeMode(mode);
  persistSettings(toast);
}

function handleFloatingBallChange(checked: boolean): void {
  settings.showFloatingBall = checked;
  persistSettings(toast);
}

async function handleExportConfig(): Promise<void> {
  try {
    const json = exportSettings();
    const downloaded = downloadJsonFile('inkframe-settings.json', json);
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
      <h3 class="ink-section-title">默认配置</h3>

      <div class="ink-editor-grid ink-editor-grid--3">
        <InkSelect
          :model-value="settings.activeLlmConnectionId"
          :options="llmConnectionOptions"
          label="提示词 LLM"
          :placeholder="
            settings.llmConnections.length === 0
              ? '请先新增 LLM 连接'
              : '选择渠道...'
          "
          empty-text="请先新增 LLM 连接"
          data-ink-select="default-llm"
          @update:model-value="handleActiveLlmChange"
        />
        <InkSelect
          :model-value="settings.activeProfileId"
          :options="profileOptions"
          label="图片方案"
          placeholder="选择方案..."
          data-ink-select="default-profile"
          @update:model-value="handleActiveProfileChange"
        />
        <InkSelect
          :model-value="effectiveComicProfileValue"
          :options="comicProfileOptions"
          label="漫画方案"
          placeholder="选择方案..."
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
          label="回复后自动选句写词"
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
          <span class="ink-setting-label">当前聊天 · 自动选句</span>
        </div>
        <div class="ink-segmented" role="radiogroup" aria-label="当前聊天自动选句">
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
          description="关闭时停留在草稿态"
          data-ink-switch="auto-generate-global"
          @update:model-value="handleAutoGenerateGlobalChange"
        />
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">当前聊天 · 自动生图</span>
        </div>
        <div class="ink-segmented" role="radiogroup" aria-label="当前聊天自动生图">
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
    </section>

    <!-- 2b. V2 Visual Continuity & Director Stage -->
    <section class="ink-section" data-ink-section="v2-director">
      <h3 class="ink-section-title">视觉连续性与导演台</h3>

      <div class="ink-setting-row">
        <InkSwitch
          :model-value="settings.continuityEnabled ?? true"
          label="启用因果视觉账本与跨楼联动"
          description="追踪服装、道具与场景变化，前文改写或切 swipe 时自动标记受影响插画"
          data-ink-switch="continuity-enabled"
          @update:model-value="handleContinuityGlobalChange"
        />
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">当前聊天 · 视觉账本</span>
        </div>
        <div class="ink-segmented" role="radiogroup" aria-label="当前聊天视觉账本">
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
          label="导演台默认启用原生站位坐标"
          description="在支持空间坐标的后端（如 NovelAI V4.5 / V5）下自动注入角色站位中心"
          data-ink-switch="director-coords-default"
          @update:model-value="handleDirectorCoordsDefaultChange"
        />
      </div>

      <div class="ink-setting-row">
        <InkSwitch
          :model-value="Boolean(settings.autoAttachCharacterRefs)"
          label="生图时自动挂载角色基准参考图"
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
          <span class="ink-setting-label">前文上下文楼数</span>
          <span class="ink-setting-desc">0 为仅看本楼</span>
        </div>
        <div class="ink-range-wrap">
          <input
            type="range"
            class="ink-range"
            min="0"
            max="5"
            step="1"
            :value="settings.contextPreviousMessages"
            aria-label="前文上下文楼数"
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
