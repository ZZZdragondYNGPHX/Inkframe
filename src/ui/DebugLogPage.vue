<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { DebugLogEntry, DebugLogLlmDetail, DebugLogStatus } from '../core/types';
import { clearDebugLogs, debugLogs, exportDebugLogs } from '../state/debugLog';
import { InkButton, InkEmptyState, SvgIcon, useToast } from './components';
import { copyTextToClipboard, formatSpeechEmotionLabel, formatTtsBackendLabel } from './uiState';

const toast = useToast();

type DebugFilter = 'all' | 'llm' | 'image' | 'tts' | 'error';
const activeFilter = ref<DebugFilter>('all');
const expandedIds = reactive<Record<string, boolean>>({});

const counts = computed(() => {
  let llm = 0;
  let image = 0;
  let tts = 0;
  let error = 0;
  for (const entry of debugLogs) {
    if (entry.kind === 'llm') llm += 1;
    if (entry.kind === 'image') image += 1;
    if (entry.kind === 'tts') tts += 1;
    if (entry.status === 'error') error += 1;
  }
  return { all: debugLogs.length, llm, image, tts, error };
});

const filterItems = computed<Array<{ id: DebugFilter; label: string; count: number }>>(() => [
  { id: 'all', label: '全部', count: counts.value.all },
  { id: 'llm', label: 'LLM 写词', count: counts.value.llm },
  { id: 'image', label: '生图', count: counts.value.image },
  { id: 'tts', label: '语音 TTS', count: counts.value.tts },
  { id: 'error', label: '仅报错', count: counts.value.error },
]);

const filteredLogs = computed<DebugLogEntry[]>(() => {
  const ordered = [...debugLogs].reverse();
  if (activeFilter.value === 'all') return ordered;
  if (activeFilter.value === 'llm') return ordered.filter((item) => item.kind === 'llm');
  if (activeFilter.value === 'image') return ordered.filter((item) => item.kind === 'image');
  if (activeFilter.value === 'tts') return ordered.filter((item) => item.kind === 'tts');
  return ordered.filter((item) => item.status === 'error');
});

function toggleExpand(id: string): void {
  expandedIds[id] = !expandedIds[id];
}

function handleClearLogs(): void {
  clearDebugLogs();
  for (const key of Object.keys(expandedIds)) {
    delete expandedIds[key];
  }
  toast.info('已清空调试日志');
}

async function handleCopyEntry(entry: DebugLogEntry): Promise<void> {
  try {
    const sanitizedJson = exportDebugLogs(entry.id);
    const ok = await copyTextToClipboard(sanitizedJson);
    if (ok) {
      toast.success('已复制脱敏诊断 JSON');
    } else {
      toast.error('剪贴板不可用，复制失败');
    }
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '导出诊断日志失败');
  }
}

type DebugLogBlockKey =
  | 'llm.messages'
  | 'llm.rawResponse'
  | 'llm.parsedDraft'
  | 'llm.errorRaw'
  | 'image.payload'
  | 'image.errorRaw'
  | 'tts.errorRaw';

function extractSanitizedBlockText(entry: DebugLogEntry, block: DebugLogBlockKey): string {
  switch (block) {
    case 'llm.messages':
      return formatJson(entry.llmDetail?.messages);
    case 'llm.rawResponse':
      return formatJson(entry.llmDetail?.rawResponse);
    case 'llm.parsedDraft':
      return formatJson(entry.llmDetail?.parsedDraft);
    case 'llm.errorRaw':
      return formatJson(entry.llmDetail?.errorRaw);
    case 'image.payload':
      return formatJson(entry.imageDetail?.payload);
    case 'image.errorRaw':
      return formatJson(entry.imageDetail?.errorRaw);
    case 'tts.errorRaw':
      return formatJson(entry.ttsDetail?.errorRaw);
  }
}

async function handleCopyBlock(
  entryId: string,
  block: DebugLogBlockKey,
  label: string,
): Promise<void> {
  try {
    const sanitizedEntry = JSON.parse(exportDebugLogs(entryId)) as DebugLogEntry;
    const text = extractSanitizedBlockText(sanitizedEntry, block);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      toast.success(`已复制${label}`);
    } else {
      toast.error('剪贴板不可用，复制失败');
    }
  } catch (error) {
    toast.error(error instanceof Error ? error.message : '导出诊断日志失败');
  }
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

function formatJson(value: unknown): string {
  if (value === undefined) return '';
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatLlmStage(stage?: DebugLogLlmDetail['stage']): string {
  if (stage === 'request') return '请求发送';
  if (stage === 'parse') return '响应解析';
  if (stage === 'validate') return '安全校验';
  return '';
}

function formatLlmConnectionMode(mode?: DebugLogLlmDetail['connectionMode']): string {
  if (mode === 'st_main') return '酒馆主连接';
  if (mode === 'custom') return '独立连接';
  return '';
}

function formatTimeoutLabel(timeoutMs: number): string {
  if (timeoutMs >= 1000) {
    const sec = timeoutMs / 1000;
    return Number.isInteger(sec) ? `${sec}s` : `${sec.toFixed(1)}s`;
  }
  return `${timeoutMs}ms`;
}

function formatLlmParams(detail: DebugLogLlmDetail): string {
  const parts: string[] = [];
  if (detail.maxTokens !== undefined) parts.push(`max_tokens ${detail.maxTokens}`);
  if (detail.temperature !== undefined) parts.push(`temp ${detail.temperature}`);
  if (detail.timeoutMs !== undefined) parts.push(`超时 ${formatTimeoutLabel(detail.timeoutMs)}`);
  return parts.join(' · ');
}

const KIND_LABEL: Record<DebugLogEntry['kind'], string> = {
  llm: 'LLM 写词',
  image: '生图',
  tts: '语音 TTS',
};

const STATUS_LABEL: Record<DebugLogStatus, string> = {
  running: '进行中',
  success: '成功',
  cancelled: '已取消',
  error: '失败',
};

const STATUS_CLASS: Record<DebugLogStatus, string> = {
  running: 'ink-badge--info',
  success: 'ink-badge--success',
  cancelled: 'ink-badge--muted',
  error: 'ink-badge--danger',
};
</script>

<template>
  <div class="ink-page" data-ink-page="debug">
    <header class="ink-page-header">
      <div class="ink-page-heading">
        <h2 class="ink-page-title">调试日志</h2>
      </div>
    </header>

    <!-- Filter Capsules & Clear Action -->
    <div class="ink-filter-bar">
      <div class="ink-filter-pills" role="tablist" aria-label="日志类型筛选">
        <button
          v-for="item in filterItems"
          :key="item.id"
          type="button"
          role="tab"
          class="ink-filter-pill"
          :class="{ 'ink-filter-pill--active': activeFilter === item.id }"
          :aria-selected="activeFilter === item.id ? 'true' : 'false'"
          :data-ink-log-filter="item.id"
          @click="activeFilter = item.id"
        >
          <span>{{ item.label }}</span>
          <span class="ink-filter-count">{{ item.count }}</span>
        </button>
      </div>

      <InkButton
        variant="ghost"
        size="sm"
        class="ink-log-compact-btn"
        :disabled="debugLogs.length === 0"
        data-ink-action="clear-logs"
        @click="handleClearLogs"
      >
        <SvgIcon name="trash" :size="13" />
        <span>清空日志</span>
      </InkButton>
    </div>

    <InkEmptyState
      v-if="filteredLogs.length === 0"
      icon="terminal"
      :title="debugLogs.length === 0 ? '暂无调用日志' : '当前筛选无日志'"
    />

    <div v-else class="ink-log-list" data-ink-log-list>
      <div
        v-for="entry in filteredLogs"
        :key="entry.id"
        class="ink-log-item"
        :class="{
          'ink-log-item--error': entry.status === 'error',
          'ink-log-item--expanded': expandedIds[entry.id],
        }"
        :data-ink-log-id="entry.id"
        :data-ink-log-kind="entry.kind"
        :data-ink-log-status="entry.status"
      >
        <div
          class="ink-log-summary"
          role="button"
          tabindex="0"
          :aria-expanded="expandedIds[entry.id] ? 'true' : 'false'"
          data-ink-action="toggle-log"
          @click="toggleExpand(entry.id)"
          @keydown.self.enter.prevent="toggleExpand(entry.id)"
          @keydown.self.space.prevent="toggleExpand(entry.id)"
        >
          <div class="ink-log-summary-main">
            <div class="ink-log-summary-top">
              <span class="ink-log-time">{{ formatTime(entry.timestamp) }}</span>
              <span class="ink-meta-tag">
                {{ KIND_LABEL[entry.kind] }}
              </span>
              <span
                v-if="entry.kind === 'llm' && entry.llmDetail?.taskLabel"
                class="ink-log-task-badge"
                data-ink-log-task-label
              >
                {{ entry.llmDetail.taskLabel }}
              </span>
              <span class="ink-badge" :class="STATUS_CLASS[entry.status]">
                {{ STATUS_LABEL[entry.status] }}
              </span>
              <span
                v-if="entry.kind === 'llm' && entry.llmDetail?.errorCode"
                class="ink-badge ink-badge--danger ink-badge--mono"
                data-ink-log-error-code
              >
                {{ entry.llmDetail.errorCode }}
              </span>
              <span
                v-if="entry.messageId !== undefined"
                class="ink-meta-tag ink-meta-tag--mono"
              >
                #{{ entry.messageId
                }}{{ entry.swipeId !== undefined ? ` · swipe ${entry.swipeId}` : '' }}
              </span>
              <span
                v-if="entry.durationMs !== undefined"
                class="ink-meta-tag ink-meta-tag--mono"
              >
                {{ entry.durationMs }}ms
              </span>
              <span
                v-if="entry.httpStatus !== undefined"
                :class="
                  entry.httpStatus >= 400
                    ? 'ink-badge ink-badge--danger ink-badge--mono'
                    : 'ink-meta-tag ink-meta-tag--mono'
                "
              >
                HTTP {{ entry.httpStatus }}
              </span>
            </div>

            <div v-if="entry.errorSummary" class="ink-log-error-line">
              {{ entry.errorSummary }}
            </div>
          </div>

          <div class="ink-log-summary-right">
            <span class="ink-log-copy-wrap" @click.stop>
              <InkButton
                variant="secondary"
                size="sm"
                class="ink-log-copy-btn"
                title="复制脱敏诊断 JSON"
                aria-label="复制脱敏诊断 JSON"
                data-ink-action="copy-log-json"
                @click="handleCopyEntry(entry)"
              >
                <SvgIcon name="copy" :size="12" />
                <span>复制 JSON</span>
              </InkButton>
            </span>
            <SvgIcon
              name="chevron-down"
              :size="15"
              class="ink-collapse-chevron"
              :class="{ 'ink-collapse-chevron--open': expandedIds[entry.id] }"
            />
          </div>
        </div>

        <!-- Expanded Sanitized Details -->
        <div v-if="expandedIds[entry.id]" class="ink-log-detail" data-ink-log-detail>
          <!-- Top Error Diagnostic Summary Card -->
          <div
            v-if="entry.status === 'error' && entry.errorSummary"
            class="ink-log-error-card"
            role="alert"
            data-ink-log-error-card
          >
            <div class="ink-log-error-card-head">
              <span class="ink-log-error-card-title">
                <SvgIcon name="alert" :size="14" />
                <span>失败诊断摘要</span>
              </span>
              <div class="ink-log-error-card-tags">
                <span
                  v-if="entry.kind === 'llm' && entry.llmDetail?.stage"
                  class="ink-badge ink-badge--danger"
                >
                  阶段：{{ formatLlmStage(entry.llmDetail.stage) }}
                </span>
                <span
                  v-if="entry.kind === 'llm' && entry.llmDetail?.errorCode"
                  class="ink-badge ink-badge--danger ink-badge--mono"
                >
                  {{ entry.llmDetail.errorCode }}
                </span>
                <span
                  v-if="entry.httpStatus !== undefined"
                  class="ink-badge ink-badge--danger ink-badge--mono"
                >
                  HTTP {{ entry.httpStatus }}
                </span>
              </div>
            </div>
            <div class="ink-log-error-card-summary">{{ entry.errorSummary }}</div>
          </div>

          <!-- Stage 1: LLM Detail -->
          <template v-if="entry.kind === 'llm' && entry.llmDetail">
            <div class="ink-kv-grid">
              <div v-if="entry.llmDetail.taskLabel" class="ink-kv-item">
                <span class="ink-kv-label">任务</span>
                <span class="ink-kv-value">{{ entry.llmDetail.taskLabel }}</span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">请求 URL</span>
                <span class="ink-kv-value">{{ entry.llmDetail.url }}</span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">模型</span>
                <span class="ink-kv-value">{{ entry.llmDetail.model || '未记录' }}</span>
              </div>
              <div v-if="entry.llmDetail.connectionMode" class="ink-kv-item">
                <span class="ink-kv-label">连接方式</span>
                <span class="ink-kv-value">
                  {{ formatLlmConnectionMode(entry.llmDetail.connectionMode) }}
                </span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">传输模式</span>
                <span class="ink-kv-value">{{ entry.llmDetail.stream ? '流式 (SSE)' : '非流式' }}</span>
              </div>
              <div v-if="formatLlmParams(entry.llmDetail)" class="ink-kv-item">
                <span class="ink-kv-label">参数预算</span>
                <span class="ink-kv-value">{{ formatLlmParams(entry.llmDetail) }}</span>
              </div>
              <div v-if="entry.llmDetail.stage" class="ink-kv-item">
                <span class="ink-kv-label">阶段</span>
                <span class="ink-kv-value">{{ formatLlmStage(entry.llmDetail.stage) }}</span>
              </div>
              <div v-if="entry.llmDetail.errorCode" class="ink-kv-item">
                <span class="ink-kv-label">错误码</span>
                <span class="ink-kv-value ink-kv-value--danger">{{ entry.llmDetail.errorCode }}</span>
              </div>
              <div v-if="entry.llmDetail.rawResponseLength !== undefined" class="ink-kv-item">
                <span class="ink-kv-label">原始回复长度</span>
                <span class="ink-kv-value">
                  {{ entry.llmDetail.rawResponseLength.toLocaleString() }} 字符
                </span>
              </div>
            </div>

            <div
              v-if="entry.llmDetail.warning"
              class="ink-callout ink-callout--warning"
              data-ink-llm-warning
            >
              <SvgIcon name="alert" :size="14" class="ink-callout-icon" />
              <div class="ink-callout-body">
                <span>{{ entry.llmDetail.warning }}</span>
              </div>
            </div>

            <!-- Highlighted <think> Content -->
            <div
              v-if="entry.llmDetail.thinkContent"
              class="ink-think-block"
              data-ink-think-block
            >
              <span class="ink-think-label">
                <SvgIcon name="sparkles" :size="13" />
                <span>思考模型 &lt;think&gt; 原文（已自动剥离，不影响草稿解析）</span>
              </span>
              <pre class="ink-think-text">{{ entry.llmDetail.thinkContent }}</pre>
            </div>

            <div class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">发送消息 (messages)</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{ entry.llmDetail.messages.length }} 条
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'llm.messages', '发送消息')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ formatJson(entry.llmDetail.messages) }}</pre>
            </div>

            <div v-if="entry.llmDetail.rawResponse !== undefined" class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">模型原始回复 (rawResponse)</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{
                      (
                        entry.llmDetail.rawResponseLength ?? entry.llmDetail.rawResponse.length
                      ).toLocaleString()
                    }}
                    字符
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'llm.rawResponse', '模型原始回复')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ entry.llmDetail.rawResponse }}</pre>
            </div>

            <div v-if="entry.llmDetail.parsedDraft !== undefined" class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">解析后的结构化草稿 (parsedDraft)</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{ formatJson(entry.llmDetail.parsedDraft).length.toLocaleString() }} 字符
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'llm.parsedDraft', '结构化草稿')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ formatJson(entry.llmDetail.parsedDraft) }}</pre>
            </div>

            <div v-if="entry.llmDetail.errorRaw" class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">报错原文 (errorRaw)</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{ entry.llmDetail.errorRaw.length.toLocaleString() }} 字符
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'llm.errorRaw', '报错原文')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ entry.llmDetail.errorRaw }}</pre>
            </div>
          </template>

          <!-- Stage 2: Image Detail -->
          <template v-else-if="entry.kind === 'image' && entry.imageDetail">
            <div class="ink-kv-grid">
              <div class="ink-kv-item">
                <span class="ink-kv-label">后端</span>
                <span class="ink-kv-value">
                  {{
                    entry.imageDetail.backendType === 'nai'
                      ? 'NovelAI'
                      : entry.imageDetail.backendType === 'openai'
                        ? 'OpenAI 兼容'
                        : 'ComfyUI'
                  }}
                </span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">地址与通道</span>
                <span class="ink-kv-value">
                  {{ entry.imageDetail.endpoint }}
                  <template v-if="entry.imageDetail.channel">
                    ({{ entry.imageDetail.channel === 'st_proxy' ? '酒馆代理' : '浏览器直连' }})
                  </template>
                </span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">模型 / 工作流</span>
                <span class="ink-kv-value">{{ entry.imageDetail.modelOrWorkflow || '未记录' }}</span>
              </div>
              <div v-if="entry.imageDetail.responseFormat" class="ink-kv-item">
                <span class="ink-kv-label">响应格式</span>
                <span class="ink-kv-value">{{ entry.imageDetail.responseFormat }}</span>
              </div>
              <div v-if="entry.imageDetail.savedPath" class="ink-kv-item">
                <span class="ink-kv-label">落盘路径</span>
                <span class="ink-kv-value">{{ entry.imageDetail.savedPath }}</span>
              </div>
            </div>

            <div v-if="entry.imageDetail.payload !== undefined" class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">实际发送 Payload（已脱敏）</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{ formatJson(entry.imageDetail.payload).length.toLocaleString() }} 字符
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'image.payload', '请求 Payload')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ formatJson(entry.imageDetail.payload) }}</pre>
            </div>

            <div v-if="entry.imageDetail.errorRaw" class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">报错原文 (errorRaw)</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{ entry.imageDetail.errorRaw.length.toLocaleString() }} 字符
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'image.errorRaw', '报错原文')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ entry.imageDetail.errorRaw }}</pre>
            </div>
          </template>

          <!-- Stage 3: TTS Detail -->
          <template v-else-if="entry.kind === 'tts' && entry.ttsDetail">
            <div class="ink-kv-grid">
              <div class="ink-kv-item">
                <span class="ink-kv-label">TTS 后端</span>
                <span class="ink-kv-value">
                  {{ formatTtsBackendLabel(entry.ttsDetail.backendType) }}
                </span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">语音方案 ID</span>
                <span class="ink-kv-value">{{ entry.ttsDetail.profileId }}</span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">情绪</span>
                <span class="ink-kv-value">
                  {{ formatSpeechEmotionLabel(entry.ttsDetail.emotion) }}
                </span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">合成文本长度</span>
                <span class="ink-kv-value">{{ entry.ttsDetail.textLength }} 字</span>
              </div>
              <div v-if="entry.ttsDetail.segmentId" class="ink-kv-item">
                <span class="ink-kv-label">片段 ID</span>
                <span class="ink-kv-value">{{ entry.ttsDetail.segmentId }}</span>
              </div>
              <div v-if="entry.ttsDetail.extension" class="ink-kv-item">
                <span class="ink-kv-label">音频格式</span>
                <span class="ink-kv-value">{{ entry.ttsDetail.extension.toUpperCase() }}</span>
              </div>
              <div v-if="entry.ttsDetail.byteLength !== undefined" class="ink-kv-item">
                <span class="ink-kv-label">音频大小</span>
                <span class="ink-kv-value">{{ formatBytes(entry.ttsDetail.byteLength) }}</span>
              </div>
              <div v-if="entry.ttsDetail.storage" class="ink-kv-item">
                <span class="ink-kv-label">存储位置</span>
                <span class="ink-kv-value">
                  {{ entry.ttsDetail.storage === 'server' ? '服务端落盘' : '本机缓存' }}
                </span>
              </div>
            </div>

            <div
              v-if="entry.ttsDetail.warning"
              class="ink-callout ink-callout--warning"
            >
              <SvgIcon name="alert" :size="14" class="ink-callout-icon" />
              <div class="ink-callout-body">
                <span>{{ entry.ttsDetail.warning }}</span>
              </div>
            </div>

            <div v-if="entry.ttsDetail.errorRaw" class="ink-detail-block">
              <div class="ink-detail-block-head">
                <span class="ink-detail-label">报错原文 (errorRaw)</span>
                <div class="ink-detail-block-meta">
                  <span class="ink-meta-tag ink-meta-tag--mono">
                    {{ entry.ttsDetail.errorRaw.length.toLocaleString() }} 字符
                  </span>
                  <button
                    type="button"
                    class="ink-detail-copy-btn"
                    data-ink-action="copy-log-block"
                    @click="handleCopyBlock(entry.id, 'tts.errorRaw', '报错原文')"
                  >
                    <SvgIcon name="copy" :size="11" />
                    <span>复制</span>
                  </button>
                </div>
              </div>
              <pre class="ink-code-block">{{ entry.ttsDetail.errorRaw }}</pre>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
