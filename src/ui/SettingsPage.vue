<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ThemeMode } from '../core/types';
import { tryGetStContext } from '../st/context';
import type { STContext } from '../st/types';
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
    subtitle: profile.backendType === 'nai' ? 'NovelAI' : 'ComfyUI',
  })),
);

type TriState = 'inherit' | 'on' | 'off';

const TRI_STATE_OPTIONS: ReadonlyArray<{ value: TriState; label: string }> = [
  { value: 'inherit', label: '跟随全局' },
  { value: 'on', label: '强制开启' },
  { value: 'off', label: '强制关闭' },
];

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string }> = [
  { value: 'auto', label: '跟随酒馆' },
  { value: 'dark', label: '暗墨主题' },
  { value: 'light', label: '暖纸主题' },
];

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

function handleContextMessagesChange(event: Event): void {
  const next = Math.max(0, Math.min(5, Number((event.target as HTMLInputElement).value) || 0));
  settings.contextPreviousMessages = next;
  persistSettings(toast);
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
      toast.success('已导出配置 JSON（不含本机密钥）');
    } else {
      const copied = await copyTextToClipboard(json);
      if (copied) toast.success('已复制配置 JSON（不含本机密钥）');
      else toast.error('导出配置失败');
    }
  } catch (error) {
    toast.error(`导出失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleCopyConfigJson(): Promise<void> {
  try {
    const json = exportSettings();
    const copied = await copyTextToClipboard(json);
    if (copied) toast.success('已复制配置 JSON（不含本机密钥）');
    else toast.error('剪贴板不可用，复制失败');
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
    toast.success('配置导入成功（本机密钥不受影响）');
    importJsonText.value = '';
    importPanelOpen.value = false;
  } catch (error) {
    toast.error(`导入配置失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

async function handleImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    applyImportJson(await file.text());
  } catch {
    toast.error('读取配置文件失败');
  }
}
</script>

<template>
  <div class="ink-page" data-ink-page="settings">
    <header class="ink-page-header">
      <div class="ink-page-heading">
        <h2 class="ink-page-title">通用设置</h2>
        <p class="ink-page-desc">
          管理默认通道与方案、两阶段自动化开关（含本聊天覆盖）、上下文楼数、主题外观与配置迁移。
        </p>
      </div>
    </header>

    <!-- ================================================================== -->
    <!-- 1. Quick Default Switching                                         -->
    <!-- ================================================================== -->
    <section class="ink-section ink-section--flush">
      <div class="ink-section-heading">
        <h3 class="ink-section-title">当前默认配置</h3>
        <p class="ink-section-desc">快捷切换全局默认的提示词 LLM 渠道与生图模型方案。</p>
      </div>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkSelect
          :model-value="settings.activeLlmConnectionId"
          :options="llmConnectionOptions"
          label="默认提示词 LLM 渠道"
          placeholder="选择默认 LLM..."
          data-ink-select="default-llm"
          @update:model-value="handleActiveLlmChange"
        />
        <InkSelect
          :model-value="settings.activeProfileId"
          :options="profileOptions"
          label="默认模型方案 (Profile)"
          placeholder="选择默认方案..."
          data-ink-select="default-profile"
          @update:model-value="handleActiveProfileChange"
        />
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- 2. Two-Stage Automation Switches + Per-Chat Tri-State Overrides    -->
    <!-- ================================================================== -->
    <section class="ink-section">
      <div class="ink-section-heading">
        <h3 class="ink-section-title">自动化流程与本聊天覆盖</h3>
        <p class="ink-section-desc">
          两项开关彼此独立且默认关闭：不开启自动生图时，写词完成将停留在墨签草稿态等待确认，避免意外扣费。
        </p>
      </div>

      <!-- Switch 1: Auto Select on Assistant Message -->
      <div class="ink-setting-row">
        <InkSwitch
          :model-value="settings.autoSelectOnAssistantMessage"
          label="回复后自动选句写词（全局）"
          description="新助手回复稳定落盘后，由独立提示词 LLM 通读本楼挑出原句并生成草稿（不打扰主模型）。"
          data-ink-switch="auto-select-global"
          @update:model-value="handleAutoSelectGlobalChange"
        />
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">单楼自动选句上限</span>
          <span class="ink-setting-desc">限制自动模式每次最多挑选的原句数量（1 ~ 5 句）。</span>
        </div>
        <div class="ink-range-wrap">
          <input
            type="range"
            class="ink-range"
            min="1"
            max="5"
            step="1"
            :value="settings.autoSelectMaxSentences"
            aria-label="单楼自动选句上限"
            data-ink-range="auto-select-max"
            @input="handleAutoSelectMaxChange"
          />
          <span class="ink-range-value">{{ settings.autoSelectMaxSentences }} 句</span>
        </div>
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">本聊天覆盖 · 自动选句写词</span>
          <span class="ink-setting-desc">仅影响当前聊天，优先级高于全局设置。</span>
        </div>
        <div class="ink-segmented" role="radiogroup" aria-label="本聊天自动选句覆盖">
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

      <!-- Switch 2: Auto Generate After Prompt -->
      <div class="ink-setting-row">
        <InkSwitch
          :model-value="settings.autoGenerateAfterPrompt"
          label="写词后自动紧接着生图（全局）"
          description="同时作用于手动确认和自动选句产出的新草稿；关闭时需手动点击卡片「生成插图」。"
          data-ink-switch="auto-generate-global"
          @update:model-value="handleAutoGenerateGlobalChange"
        />
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">本聊天覆盖 · 写词后自动生图</span>
          <span class="ink-setting-desc">仅影响当前聊天，优先级高于全局设置。</span>
        </div>
        <div class="ink-segmented" role="radiogroup" aria-label="本聊天自动生图覆盖">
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

    <!-- ================================================================== -->
    <!-- 3. Context Window                                                  -->
    <!-- ================================================================== -->
    <section class="ink-section">
      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">前文上下文楼数</span>
          <span class="ink-setting-desc">
            默认 1 楼，接住上一楼交代的地点、天气或换装语境；调为 0 时仅看本楼正文以节省 Token。
          </span>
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
    </section>

    <!-- ================================================================== -->
    <!-- 4. Theme & Entry Preference                                        -->
    <!-- ================================================================== -->
    <section class="ink-section">
      <div class="ink-section-heading">
        <h3 class="ink-section-title">外观与入口</h3>
      </div>

      <div class="ink-setting-row">
        <div class="ink-setting-info">
          <span class="ink-setting-label">界面主题</span>
          <span class="ink-setting-desc">默认自动贴合酒馆明暗背景，也可手动锁定暗墨或暖纸主题。</span>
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
          label="显示屏幕悬浮球快捷入口"
          description="默认关闭以保持阅读视野纯净；顶部导航栏与扩展菜单始终保留入口。"
          data-ink-switch="floating-ball"
          @update:model-value="handleFloatingBallChange"
        />
      </div>
    </section>

    <!-- ================================================================== -->
    <!-- 5. Config Export / Import (Secret-Free)                            -->
    <!-- ================================================================== -->
    <section class="ink-section">
      <div class="ink-section-heading">
        <h3 class="ink-section-title">配置导出与导入</h3>
        <p class="ink-section-desc">
          用于备份或跨设备迁移方案、预设与全局角色卡；导出的 JSON 严格不包含任何本机 API 密钥。
        </p>
      </div>

      <div class="ink-callout ink-callout--info">
        <SvgIcon name="info" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>
            导出文件仅包含连接地址、模型方案、提示词/画风预设与全局角色库，<strong>不含本机浏览器密钥</strong>。导入含密钥字段的文件会被自动拦截。
          </span>
        </div>
      </div>

      <div class="ink-page-actions">
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="export-settings"
          @click="handleExportConfig"
        >
          <SvgIcon name="download" :size="14" />
          <span>导出配置 JSON</span>
        </InkButton>
        <InkButton
          variant="ghost"
          size="sm"
          data-ink-action="copy-settings-json"
          @click="handleCopyConfigJson"
        >
          <SvgIcon name="copy" :size="14" />
          <span>复制配置 JSON</span>
        </InkButton>
        <InkButton
          variant="secondary"
          size="sm"
          data-ink-action="toggle-import-settings"
          @click="importPanelOpen = !importPanelOpen"
        >
          <SvgIcon name="upload" :size="14" />
          <span>导入配置 JSON</span>
        </InkButton>
      </div>

      <div v-if="importPanelOpen" class="ink-editor" data-ink-import-settings-panel>
        <div class="ink-editor-head">
          <h4 class="ink-editor-title">导入 Inkframe 配置 JSON</h4>
          <InkButton variant="secondary" size="sm" @click="importFileInput?.click()">
            <SvgIcon name="upload" :size="13" />
            <span>选择 .json 文件</span>
          </InkButton>
          <input
            ref="importFileInput"
            type="file"
            accept=".json,application/json"
            class="ink-sr-file-input"
            @change="handleImportFile"
          />
        </div>

        <InkTextarea
          v-model="importJsonText"
          label="粘贴配置 JSON 内容"
          monospace
          :rows="6"
          placeholder='{"version": 1, ...}'
          data-ink-input="import-settings-json"
        />

        <div class="ink-editor-foot">
          <InkButton variant="ghost" size="sm" @click="importPanelOpen = false">取消</InkButton>
          <InkButton
            variant="primary"
            size="sm"
            data-ink-action="confirm-import-settings"
            @click="applyImportJson(importJsonText)"
          >
            确认导入并覆盖当前配置
          </InkButton>
        </div>
      </div>
    </section>
  </div>
</template>
