<script setup lang="ts">
import { computed, ref } from 'vue';
import type {
  TextCleanAction,
  TextCleanPreset,
  TextCleanRule,
} from '../core/types';
import {
  BUILTIN_TEXT_CLEAN_PRESETS,
  applyTextCleanPreset,
  cleanMessageText,
  isSafeCleanRegex,
  isValidCleanTagName,
} from '../core/textCleaner';
import { tryGetStContext } from '../st/context';
import { containsSecretText } from '../state/secrets';
import { settings } from '../state/settings';
import {
  detectChronoWeavePeer,
  listChronoWeaveRuleScopes,
  pullTagCleanRulesFromChronoWeave,
  pushTagCleanRulesToChronoWeave,
  type TagCleanPullOptions,
} from '../state/tagCleanSync';
import {
  InkButton,
  InkEmptyState,
  InkInput,
  InkSelect,
  InkSubPage,
  InkSwitch,
  InkTextarea,
  SvgIcon,
  useToast,
  type InkSelectOption,
} from './components';
import { createUid, persistSettings } from './uiState';

const toast = useToast();

type CleaningSubPage = 'none' | 'add-rule' | 'sandbox';
const activeSubPage = ref<CleaningSubPage>('none');

function openAddRuleSubPage(): void {
  ruleFormError.value = '';
  activeSubPage.value = 'add-rule';
}

function openSandboxSubPage(): void {
  activeSubPage.value = 'sandbox';
}

function closeSubPage(): void {
  ruleFormError.value = '';
  activeSubPage.value = 'none';
}

const DEFAULT_SANDBOX_SAMPLE = [
  '<think>先构思雨夜书店的镜头构图、暖黄灯光与角色站位。</think>',
  '<content>雨点敲打着书店橱窗，她推开木门，风铃轻响了一声。</content>',
  '<UpdateVariable>mood = calm; location = bookstore</UpdateVariable>',
  '<ooc>（本段保持温暖治愈基调，不改动人物设定）</ooc>',
].join('\n');

const ACTION_OPTIONS: InkSelectOption<TextCleanAction>[] = [
  { value: 'drop_block', label: '整块排除', subtitle: '移除标签及内部文本' },
  { value: 'unwrap_keep', label: '去壳保留', subtitle: '仅移除标签，保留正文' },
];

// ============================================================================
// 1. Global Cleaning Toggles
// ============================================================================

function handleEnabledChange(next: boolean): void {
  const prev = settings.textCleaning.enabled;
  settings.textCleaning.enabled = next;
  if (!persistSettings(toast)) {
    settings.textCleaning.enabled = prev;
  }
}

function handleStripInvisibleChange(next: boolean): void {
  const prev = settings.textCleaning.stripInvisibleChars;
  settings.textCleaning.stripInvisibleChars = next;
  if (!persistSettings(toast)) {
    settings.textCleaning.stripInvisibleChars = prev;
  }
}

// ============================================================================
// 2. ChronoWeave One-Click Sync
// ============================================================================

const peerState = ref(detectChronoWeavePeer());
const peerScopes = ref(listChronoWeaveRuleScopes());
const selectedPullSource = ref('effective');
const pushingSync = ref(false);

const peerBadgeText = computed(() => {
  if (peerState.value.mode === 'bridge') return '已连接 ChronoWeave（实时）';
  if (peerState.value.mode === 'settings') return '已检测到 ChronoWeave 配置';
  return '未检测到 ChronoWeave';
});

const peerBadgeClass = computed(() => {
  if (peerState.value.mode === 'bridge') return 'ink-badge--success';
  if (peerState.value.mode === 'settings') return 'ink-badge--info';
  return 'ink-badge--muted';
});

function formatChronoWeaveScopeName(key?: string): string {
  if (!key) return '';
  if (key.startsWith('group:')) {
    return `群聊 ${key.slice('group:'.length)}`;
  }
  const matched = tryGetStContext()?.characters?.find((char) => char?.avatar === key);
  const charName = matched?.name?.trim();
  if (charName) return charName;
  return key.replace(/\.(?:png|jpe?g|webp|gif)$/i, '');
}

const pullScopeOptions = computed<InkSelectOption<string>[]>(() => {
  const scopes = peerScopes.value;
  if (!scopes || scopes.overrides.length === 0) return [];
  const effectiveOption: InkSelectOption<string> =
    scopes.hasActiveOverride && scopes.activeCharacterKey
      ? {
          value: 'effective',
          label: '当前生效（角色覆盖）',
          subtitle: formatChronoWeaveScopeName(scopes.activeCharacterKey),
        }
      : {
          value: 'effective',
          label: '当前生效（全局规则）',
          subtitle: `${scopes.globalCount} 条规则`,
        };
  return [
    effectiveOption,
    {
      value: 'global',
      label: '全局规则',
      subtitle: `${scopes.globalCount} 条规则`,
    },
    ...scopes.overrides.map((override) => ({
      value: `character:${override.key}`,
      label: `角色覆盖：${formatChronoWeaveScopeName(override.key)}`,
      subtitle: `${override.count} 条规则`,
    })),
  ];
});

function refreshPeerStatus(): void {
  peerState.value = detectChronoWeavePeer();
  peerScopes.value = listChronoWeaveRuleScopes();
  if (selectedPullSource.value.startsWith('character:')) {
    const selectedKey = selectedPullSource.value.slice('character:'.length);
    const exists = peerScopes.value?.overrides.some((entry) => entry.key === selectedKey) ?? false;
    if (!exists) {
      selectedPullSource.value = 'effective';
    }
  }
}

function resolvePullOptions(): TagCleanPullOptions {
  const source = selectedPullSource.value;
  if (source === 'global') return { scope: 'global' };
  if (source.startsWith('character:')) {
    return { scope: 'character', characterKey: source.slice('character:'.length) };
  }
  return { scope: 'effective' };
}

function handlePullFromChronoWeave(): void {
  try {
    const result = pullTagCleanRulesFromChronoWeave(resolvePullOptions());
    refreshPeerStatus();
    if (result.scope === 'character') {
      const name = formatChronoWeaveScopeName(result.characterKey);
      toast.success(
        name
          ? `已从 ChronoWeave 拉取 ${result.count} 条清洗规则（角色覆盖：${name}）`
          : `已从 ChronoWeave 拉取 ${result.count} 条清洗规则（当前角色覆盖）`,
      );
    } else {
      toast.success(`已从 ChronoWeave 拉取 ${result.count} 条清洗规则（全局规则）`);
    }
  } catch (error) {
    refreshPeerStatus();
    toast.error(error instanceof Error ? error.message : '从 ChronoWeave 拉取失败');
  }
}

async function handlePushToChronoWeave(): Promise<void> {
  if (pushingSync.value) return;
  pushingSync.value = true;
  try {
    const result = await pushTagCleanRulesToChronoWeave();
    refreshPeerStatus();
    toast.success(`已推送 ${result.count} 条清洗规则到 ChronoWeave`);
  } catch (error) {
    refreshPeerStatus();
    toast.error(error instanceof Error ? error.message : '推送到 ChronoWeave 失败');
  } finally {
    pushingSync.value = false;
  }
}

// ============================================================================
// 3. Quick Presets (Built-in 4 + Custom Presets)
// ============================================================================

const newPresetName = ref('');
const savePresetOpen = ref(false);

const allPresets = computed<TextCleanPreset[]>(() => [
  ...BUILTIN_TEXT_CLEAN_PRESETS,
  ...settings.textCleaning.presets,
]);

function handleApplyPreset(preset: TextCleanPreset): void {
  const prevRules = settings.textCleaning.rules.map((r) => ({ ...r }));
  const prevStrip = settings.textCleaning.stripInvisibleChars;

  const applied = applyTextCleanPreset(preset);
  settings.textCleaning.rules = applied.rules;
  settings.textCleaning.stripInvisibleChars = applied.stripInvisibleChars;

  if (!persistSettings(toast)) {
    settings.textCleaning.rules = prevRules;
    settings.textCleaning.stripInvisibleChars = prevStrip;
    return;
  }
  toast.success(`已应用预设「${preset.name}」（${applied.rules.length} 条规则）`);
}

function handleSaveAsPreset(): void {
  const name = newPresetName.value.trim();
  if (!name) {
    toast.warning('请先输入自定义预设名称');
    return;
  }
  if (containsSecretText(name)) {
    toast.error('预设名称包含疑似密钥文本，请修改后再保存');
    return;
  }

  const normalizedRules = [...settings.textCleaning.rules]
    .sort((a, b) => a.order - b.order)
    .map((rule, idx) => ({ ...rule, order: (idx + 1) * 10 }));

  const nextPreset: TextCleanPreset = {
    id: createUid('clean-preset'),
    name,
    builtin: false,
    stripInvisibleChars: settings.textCleaning.stripInvisibleChars,
    rules: normalizedRules,
  };

  settings.textCleaning.presets.push(nextPreset);
  if (!persistSettings(toast)) {
    const idx = settings.textCleaning.presets.findIndex((p) => p.id === nextPreset.id);
    if (idx >= 0) settings.textCleaning.presets.splice(idx, 1);
    return;
  }

  newPresetName.value = '';
  savePresetOpen.value = false;
  toast.success(`已保存自定义预设「${nextPreset.name}」`);
}

function handleDeletePreset(preset: TextCleanPreset): void {
  if (preset.builtin) return;
  const idx = settings.textCleaning.presets.findIndex((p) => p.id === preset.id);
  if (idx < 0) return;

  const [removed] = settings.textCleaning.presets.splice(idx, 1);
  if (!persistSettings(toast)) {
    if (removed) settings.textCleaning.presets.splice(idx, 0, removed);
    return;
  }
  toast.success(`已删除预设「${preset.name}」`);
}

// ============================================================================
// 4. Rules List (Toggle / Reorder / Delete)
// ============================================================================

const sortedRules = computed<TextCleanRule[]>(() =>
  [...settings.textCleaning.rules].sort((a, b) => a.order - b.order),
);

function commitRules(nextRules: TextCleanRule[]): boolean {
  const prev = settings.textCleaning.rules.map((r) => ({ ...r }));
  settings.textCleaning.rules = nextRules.map((rule, idx) => ({
    ...rule,
    order: (idx + 1) * 10,
  }));
  if (!persistSettings(toast)) {
    settings.textCleaning.rules = prev;
    return false;
  }
  return true;
}

function handleToggleRule(ruleId: string, enabled: boolean): void {
  const next = sortedRules.value.map((rule) =>
    rule.id === ruleId ? { ...rule, enabled } : { ...rule },
  );
  commitRules(next);
}

function handleMoveRule(index: number, delta: -1 | 1): void {
  const list = sortedRules.value.map((r) => ({ ...r }));
  const targetIndex = index + delta;
  if (index < 0 || targetIndex < 0 || targetIndex >= list.length) return;
  const current = list[index]!;
  list[index] = list[targetIndex]!;
  list[targetIndex] = current;
  commitRules(list);
}

function handleDeleteRule(rule: TextCleanRule): void {
  if (rule.builtin) return;
  const next = sortedRules.value.filter((r) => r.id !== rule.id).map((r) => ({ ...r }));
  if (commitRules(next)) {
    toast.success(`已删除规则「${rule.name}」`);
  }
}

function ruleMatchSummary(rule: TextCleanRule): string {
  if (rule.mode === 'tag_name') {
    const tag = rule.tagName ?? '';
    return `<${tag}>…</${tag}>`;
  }
  const base = `/${rule.pattern ?? ''}/${rule.flags ?? 'gis'}`;
  return rule.replaceWith !== undefined ? `${base} → ${JSON.stringify(rule.replaceWith)}` : base;
}

// ============================================================================
// 5. Add Custom Rule
// ============================================================================

const newRuleMode = ref<'tag_name' | 'custom_regex'>('tag_name');
const newRuleName = ref('');
const newRuleAction = ref<TextCleanAction>('drop_block');
const newRuleTagName = ref('');
const newRulePattern = ref('');
const newRuleFlags = ref('gis');
const newRuleReplaceWith = ref('');
const ruleFormError = ref('');

function sanitizeTagName(raw: string): string {
  return raw
    .trim()
    .replace(/^<\s*\/?\s*/, '')
    .replace(/\s*\/?\s*>$/, '')
    .replace(/^\/+/, '')
    .trim();
}

function handleAddRule(): void {
  ruleFormError.value = '';
  const nameInput = newRuleName.value.trim();

  if (newRuleMode.value === 'tag_name') {
    const cleanTag = sanitizeTagName(newRuleTagName.value);
    if (!cleanTag) {
      ruleFormError.value = '请输入标签名（例如 ooc、statusbar）';
      return;
    }
    if (!isValidCleanTagName(cleanTag)) {
      ruleFormError.value = '标签名不得包含空白或尖括号、斜杠、引号、等号';
      return;
    }
    if (containsSecretText(nameInput) || containsSecretText(cleanTag)) {
      ruleFormError.value = '规则内容包含疑似密钥文本，请修改后再添加';
      return;
    }

    const rule: TextCleanRule = {
      id: createUid('clean-rule'),
      name: nameInput || `${newRuleAction.value === 'unwrap_keep' ? '保留' : '移除'} <${cleanTag}>`,
      enabled: true,
      builtin: false,
      mode: 'tag_name',
      tagName: cleanTag,
      action: newRuleAction.value,
      order: (sortedRules.value.length + 1) * 10,
    };

    if (commitRules([...sortedRules.value, rule])) {
      newRuleName.value = '';
      newRuleTagName.value = '';
      activeSubPage.value = 'none';
      toast.success(`已添加规则「${rule.name}」`);
    }
    return;
  }

  const pattern = newRulePattern.value;
  const flags = newRuleFlags.value.trim() || 'gis';
  const replaceWith = newRuleReplaceWith.value;

  if (!pattern.trim()) {
    ruleFormError.value = '请输入正则表达式源码';
    return;
  }
  if (
    containsSecretText(nameInput) ||
    containsSecretText(pattern) ||
    containsSecretText(flags) ||
    containsSecretText(replaceWith)
  ) {
    ruleFormError.value = '规则内容包含疑似密钥文本，请修改后再添加';
    return;
  }

  try {
    new RegExp(pattern, flags);
  } catch (error) {
    ruleFormError.value = `正则表达式或 Flags 无效：${error instanceof Error ? error.message : String(error)}`;
    return;
  }

  if (!isSafeCleanRegex(pattern)) {
    ruleFormError.value = '该正则存在回溯风险或超出安全限制，无法保存';
    return;
  }

  const rule: TextCleanRule = {
    id: createUid('clean-rule'),
    name: nameInput || `自定义正则 /${pattern.slice(0, 24)}/`,
    enabled: true,
    builtin: false,
    mode: 'custom_regex',
    pattern,
    flags,
    action: newRuleAction.value,
    ...(replaceWith !== '' ? { replaceWith } : {}),
    order: (sortedRules.value.length + 1) * 10,
  };

  if (commitRules([...sortedRules.value, rule])) {
    newRuleName.value = '';
    newRulePattern.value = '';
    newRuleFlags.value = 'gis';
    newRuleReplaceWith.value = '';
    activeSubPage.value = 'none';
    toast.success(`已添加规则「${rule.name}」`);
  }
}

// ============================================================================
// 6. Real-Time Cleaning Sandbox
// ============================================================================

const sandboxRaw = ref(DEFAULT_SANDBOX_SAMPLE);
const selectedChatFloor = ref('');

const chatMessages = computed(() => tryGetStContext()?.chat ?? []);

const chatFloorOptions = computed<InkSelectOption<string>[]>(() => {
  const list = chatMessages.value;
  if (!list.length) return [];
  const options: InkSelectOption<string>[] = [];
  const start = Math.max(0, list.length - 30);
  for (let i = list.length - 1; i >= start; i -= 1) {
    const msg = list[i];
    if (!msg || typeof msg.mes !== 'string' || !msg.mes.trim()) continue;
    const speaker = msg.name?.trim() || (msg.is_user ? '用户' : 'AI');
    const preview = msg.mes.replace(/\s+/g, ' ').trim().slice(0, 42);
    options.push({
      value: String(i),
      label: `#${i} · ${speaker}`,
      subtitle: preview,
    });
  }
  return options;
});

function handleLoadChatFloor(value: string | number): void {
  const key = String(value);
  selectedChatFloor.value = key;
  const idx = Number(key);
  const msg = chatMessages.value[idx];
  if (msg && typeof msg.mes === 'string') {
    sandboxRaw.value = msg.mes;
  }
}

const sandboxResult = computed(() => cleanMessageText(sandboxRaw.value, settings.textCleaning));

function formatSegmentExcerpt(raw: string): string {
  const compact = raw.replace(/\s+/g, ' ').trim();
  return compact.length > 140 ? `${compact.slice(0, 140)}…` : compact;
}
</script>

<template>
  <div class="ink-page" data-ink-page="cleaning">
    <template v-if="activeSubPage === 'none'">
      <header class="ink-page-header">
        <div class="ink-page-heading">
          <h2 class="ink-page-title">标签清洗</h2>
          <p class="ink-page-desc">
            发送给提示词 LLM 前在副本中剥离思维链、状态栏与 OOC 标签，绝不改动原聊天正文
          </p>
        </div>
      </header>

      <!-- 1 & 2. Global Cleaning Toggles + ChronoWeave Sync in Card Group -->
      <section class="ink-card-group-block" data-ink-section="cleaning-switches">
        <div class="ink-card-group">
          <div class="ink-setting-row">
            <InkSwitch
              :model-value="settings.textCleaning.enabled"
              label="启用正文清洗"
              description="关闭时直接向提示词模型发送原文"
              data-ink-switch="cleaning-enabled"
              @update:model-value="handleEnabledChange"
            />
          </div>
          <div class="ink-setting-row">
            <InkSwitch
              :model-value="settings.textCleaning.stripInvisibleChars"
              label="剥离不可见零宽字符"
              description="清除零宽与不可见控制字符"
              data-ink-switch="cleaning-strip-invisible"
              @update:model-value="handleStripInvisibleChange"
            />
          </div>
          <div class="ink-setting-row" data-ink-section="chronoweave-sync">
            <div class="ink-setting-info">
              <div class="ink-list-title-line">
                <span class="ink-setting-label">ChronoWeave 规则同步</span>
                <span class="ink-badge" :class="peerBadgeClass" data-ink-cw-status>
                  {{ peerBadgeText }}
                </span>
              </div>
              <span class="ink-setting-desc">
                同步当前清洗规则与零宽字符设置，推送时自动保留 ChronoWeave 分流通道
              </span>
            </div>
            <div class="ink-page-actions">
              <div
                v-if="peerScopes && peerScopes.overrides.length > 0"
                class="ink-cleaning-cw-scope-picker"
                title="选择从 ChronoWeave 拉取的规则来源（推送始终写入当前生效作用域）"
              >
                <InkSelect
                  :model-value="selectedPullSource"
                  :options="pullScopeOptions"
                  size="sm"
                  aria-label="拉取来源"
                  data-ink-select="cw-pull-scope"
                  @update:model-value="(val) => { selectedPullSource = String(val); }"
                />
              </div>
              <InkButton
                variant="ghost"
                size="sm"
                icon-only
                aria-label="刷新 ChronoWeave 状态"
                title="刷新状态"
                data-ink-action="refresh-cw-peer"
                @click="refreshPeerStatus"
              >
                <SvgIcon name="refresh" :size="13" />
              </InkButton>
              <InkButton
                variant="secondary"
                size="sm"
                data-ink-action="pull-cw"
                @click="handlePullFromChronoWeave"
              >
                <SvgIcon name="download" :size="13" />
                <span>拉取</span>
              </InkButton>
              <InkButton
                variant="secondary"
                size="sm"
                :loading="pushingSync"
                :disabled="pushingSync"
                data-ink-action="push-cw"
                @click="handlePushToChronoWeave"
              >
                <SvgIcon name="upload" :size="13" />
                <span>推送</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Quick Presets (Compact Single-Line Strip + Collapsible Save Row) -->
      <section class="ink-section" data-ink-section="cleaning-presets">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="layers" :size="15" />
            <span>快速布置预设</span>
          </h3>
        </div>

        <div class="ink-cleaning-preset-strip">
          <div
            v-for="preset in allPresets"
            :key="preset.id"
            class="ink-cleaning-preset-row"
            :data-ink-clean-preset-id="preset.id"
          >
            <div class="ink-cleaning-preset-main">
              <span class="ink-list-title">{{ preset.name }}</span>
              <span
                v-if="!preset.builtin"
                class="ink-meta-tag ink-meta-tag--accent"
              >
                自定义
              </span>
              <span class="ink-cleaning-preset-meta">
                {{ preset.rules.length }} 条规则{{ preset.stripInvisibleChars ? ' · 去零宽' : '' }}
              </span>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="secondary"
                size="sm"
                data-ink-action="apply-clean-preset"
                @click="handleApplyPreset(preset)"
              >
                一键应用
              </InkButton>
              <InkButton
                v-if="!preset.builtin"
                variant="ghost"
                size="sm"
                icon-only
                aria-label="删除预设"
                title="删除预设"
                data-ink-action="delete-clean-preset"
                @click="handleDeletePreset(preset)"
              >
                <SvgIcon name="trash" :size="13" />
              </InkButton>
            </div>
          </div>
        </div>

        <div class="ink-advanced-box" data-ink-clean-save-preset-box>
          <button
            type="button"
            class="ink-advanced-trigger"
            :aria-expanded="savePresetOpen ? 'true' : 'false'"
            data-ink-action="toggle-save-clean-preset"
            @click="savePresetOpen = !savePresetOpen"
          >
            <span class="ink-advanced-trigger-main">
              <span>将当前规则另存为预设</span>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': savePresetOpen }"
            />
          </button>

          <div v-if="savePresetOpen" class="ink-advanced-body">
            <div class="ink-inline-row ink-cleaning-save-preset">
              <div class="ink-inline-grow">
                <InkInput
                  v-model="newPresetName"
                  size="sm"
                  placeholder="输入自定义预设名称..."
                  data-ink-input="clean-preset-name"
                  @enter="handleSaveAsPreset"
                />
              </div>
              <InkButton
                variant="secondary"
                size="sm"
                data-ink-action="save-clean-preset"
                @click="handleSaveAsPreset"
              >
                <SvgIcon name="plus" :size="13" />
                <span>保存为预设</span>
              </InkButton>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Active Rules List -->
      <section class="ink-section" data-ink-section="cleaning-rules">
        <div class="ink-section-head">
          <h3 class="ink-section-title">
            <SvgIcon name="sliders" :size="15" />
            <span>清洗规则列表</span>
            <span class="ink-meta-tag">{{ sortedRules.length }} 条</span>
          </h3>
          <div class="ink-page-actions">
            <InkButton
              variant="secondary"
              size="sm"
              data-ink-action="open-clean-sandbox"
              @click="openSandboxSubPage"
            >
              <SvgIcon name="terminal" :size="13" />
              <span>测试清洗</span>
            </InkButton>
            <InkButton
              variant="primary"
              size="sm"
              data-ink-action="open-add-clean-rule"
              @click="openAddRuleSubPage"
            >
              <SvgIcon name="plus" :size="13" />
              <span>添加规则</span>
            </InkButton>
          </div>
        </div>

        <InkEmptyState
          v-if="sortedRules.length === 0"
          compact
          icon="sliders"
          title="暂无清洗规则"
          description="可以从上方快速布置一套内置预设，或点击右上角「添加规则」添加自定义规则。"
        />

        <div v-else class="ink-list" data-ink-clean-rule-list>
          <div
            v-for="(rule, idx) in sortedRules"
            :key="rule.id"
            class="ink-list-row"
            :data-ink-clean-rule-id="rule.id"
          >
            <div class="ink-cleaning-rule-left">
              <InkSwitch
                :model-value="rule.enabled"
                data-ink-action="toggle-clean-rule"
                @update:model-value="(val) => handleToggleRule(rule.id, val)"
              />
              <div class="ink-list-main">
                <div class="ink-list-title-line">
                  <span class="ink-list-title">{{ rule.name }}</span>
                  <span
                    v-if="!rule.builtin"
                    class="ink-meta-tag ink-meta-tag--accent"
                  >
                    自定义
                  </span>
                  <span class="ink-meta-tag">
                    {{ rule.action === 'drop_block' ? '整块排除' : '去壳保留' }}
                  </span>
                </div>
                <div class="ink-list-meta">
                  <span class="ink-list-mono">{{ ruleMatchSummary(rule) }}</span>
                </div>
              </div>
            </div>

            <div class="ink-list-actions">
              <InkButton
                variant="ghost"
                size="sm"
                icon-only
                :disabled="idx === 0"
                aria-label="上移优先级"
                title="上移优先级"
                data-ink-action="move-rule-up"
                @click="handleMoveRule(idx, -1)"
              >
                <SvgIcon name="arrow-up" :size="14" />
              </InkButton>
              <InkButton
                variant="ghost"
                size="sm"
                icon-only
                :disabled="idx === sortedRules.length - 1"
                aria-label="下移优先级"
                title="下移优先级"
                data-ink-action="move-rule-down"
                @click="handleMoveRule(idx, 1)"
              >
                <SvgIcon name="arrow-down" :size="14" />
              </InkButton>
              <InkButton
                v-if="!rule.builtin"
                variant="ghost"
                size="sm"
                icon-only
                aria-label="删除规则"
                title="删除规则"
                data-ink-action="delete-clean-rule"
                @click="handleDeleteRule(rule)"
              >
                <SvgIcon name="trash" :size="13" />
              </InkButton>
            </div>
          </div>
        </div>
      </section>
    </template>

    <!-- 5. Add Custom Rule Sub-page -->
    <InkSubPage
      v-else-if="activeSubPage === 'add-rule'"
      subtitle="正文清洗"
      title="添加自定义规则"
      data-ink-editor="clean-rule"
      @back="closeSubPage"
    >
      <template #actions>
        <div class="ink-segmented" role="radiogroup" aria-label="规则匹配模式">
          <button
            type="button"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': newRuleMode === 'tag_name' }"
            data-ink-rule-mode="tag_name"
            @click="newRuleMode = 'tag_name'; ruleFormError = ''"
          >
            按标签名
          </button>
          <button
            type="button"
            class="ink-segmented-btn"
            :class="{ 'ink-segmented-btn--active': newRuleMode === 'custom_regex' }"
            data-ink-rule-mode="custom_regex"
            @click="newRuleMode = 'custom_regex'; ruleFormError = ''"
          >
            按自定义正则
          </button>
        </div>
      </template>

      <div class="ink-editor-grid ink-editor-grid--2">
        <InkInput
          v-model="newRuleName"
          label="规则名称（可选）"
          placeholder="留空时自动按标签或正则生成名称"
          data-ink-input="clean-rule-name"
        />
        <InkSelect
          :model-value="newRuleAction"
          :options="ACTION_OPTIONS"
          label="处理动作"
          data-ink-select="clean-rule-action"
          @update:model-value="(val) => { newRuleAction = val as TextCleanAction; }"
        />
      </div>

      <template v-if="newRuleMode === 'tag_name'">
        <InkInput
          v-model="newRuleTagName"
          label="标签名"
          placeholder="例如：ooc 或 <statusbar>（自动去除尖括号与斜杠）"
          hint="匹配成对或自闭合标签，忽略大小写"
          data-ink-input="clean-rule-tag"
          @enter="handleAddRule"
        />
      </template>

      <template v-else>
        <div class="ink-editor-grid ink-editor-grid--2">
          <InkInput
            v-model="newRulePattern"
            label="正则表达式"
            placeholder="例如：\\[OOC:[^\\]]*\\]"
            data-ink-input="clean-rule-pattern"
          />
          <InkInput
            v-model="newRuleFlags"
            label="Flags"
            placeholder="gis"
            hint="默认 gis"
            data-ink-input="clean-rule-flags"
          />
        </div>
        <InkInput
          v-model="newRuleReplaceWith"
          label="替换文本（可选）"
          placeholder="留空则按处理动作自动剥离或保留捕获组 $1"
          data-ink-input="clean-rule-replace"
        />
      </template>

      <div
        v-if="ruleFormError"
        class="ink-callout ink-callout--danger"
        role="alert"
        data-ink-rule-error
      >
        <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span>{{ ruleFormError }}</span>
        </div>
      </div>

      <template #footer>
        <InkButton variant="ghost" size="sm" @click="closeSubPage">取消</InkButton>
        <InkButton
          variant="primary"
          size="sm"
          data-ink-action="add-clean-rule"
          @click="handleAddRule"
        >
          <SvgIcon name="plus" :size="13" />
          <span>添加规则</span>
        </InkButton>
      </template>
    </InkSubPage>

    <!-- 6. Real-Time Cleaning Sandbox Sub-page -->
    <InkSubPage
      v-else-if="activeSubPage === 'sandbox'"
      subtitle="正文清洗"
      title="实时清洗测试台"
      data-ink-clean-sandbox
      @back="closeSubPage"
    >
      <template v-if="chatFloorOptions.length > 0" #actions>
        <div class="ink-cleaning-floor-picker">
          <InkSelect
            :model-value="selectedChatFloor"
            :options="chatFloorOptions"
            size="sm"
            placeholder="载入当前聊天楼层原文…"
            data-ink-select="sandbox-chat-floor"
            @update:model-value="handleLoadChatFloor"
          />
        </div>
      </template>

      <InkTextarea
        v-model="sandboxRaw"
        label="测试原文"
        :rows="5"
        monospace
        data-ink-input="sandbox-raw"
      />

      <div
        v-if="sandboxResult.warnings.length > 0"
        class="ink-callout ink-callout--warning"
        role="alert"
        data-ink-sandbox-warnings
      >
        <SvgIcon name="alert" :size="15" class="ink-callout-icon" />
        <div class="ink-callout-body">
          <span class="ink-callout-title">清洗规则警告</span>
          <span v-for="(warn, idx) in sandboxResult.warnings" :key="idx">{{ warn }}</span>
        </div>
      </div>

      <div class="ink-cleaning-sandbox-grid">
        <div class="ink-cleaning-sandbox-pane" data-ink-sandbox-cleaned>
          <div class="ink-cleaning-pane-head">
            <span class="ink-detail-label">送入 LLM 的清洗后正文</span>
            <span class="ink-meta-tag ink-meta-tag--mono">
              {{ sandboxResult.cleanedText.length }} 字
            </span>
          </div>
          <pre class="ink-code-block">{{ sandboxResult.cleanedText || '（清洗后为空）' }}</pre>
        </div>

        <div class="ink-cleaning-sandbox-pane" data-ink-sandbox-removed>
          <div class="ink-cleaning-pane-head">
            <span class="ink-detail-label">命中的移除 / 去壳片段</span>
            <span class="ink-meta-tag ink-meta-tag--mono">
              {{ sandboxResult.removedSegments.length }} 处
            </span>
          </div>

          <div
            v-if="sandboxResult.removedSegments.length === 0"
            class="ink-cleaning-empty-hits"
          >
            当前规则未命中任何片段
          </div>
          <div v-else class="ink-cleaning-hit-list">
            <div
              v-for="(seg, idx) in sandboxResult.removedSegments"
              :key="`${seg.ruleId}-${idx}`"
              class="ink-cleaning-hit-item"
              data-ink-sandbox-hit
            >
              <div class="ink-list-title-line">
                <span class="ink-cleaning-hit-rule">{{ seg.ruleName }}</span>
                <span class="ink-meta-tag">
                  {{ seg.action === 'drop_block' ? '整块排除' : '去壳保留' }}
                </span>
              </div>
              <div class="ink-list-mono ink-cleaning-hit-excerpt">
                {{ formatSegmentExcerpt(seg.raw) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </InkSubPage>
  </div>
</template>
