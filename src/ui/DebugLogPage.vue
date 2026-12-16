<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { DebugLogEntry, DebugLogStatus } from '../core/types';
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
          @keydown.enter.prevent="toggleExpand(entry.id)"
          @keydown.space.prevent="toggleExpand(entry.id)"
        >
          <div class="ink-log-summary-main">
            <div class="ink-log-summary-top">
              <span class="ink-log-time">{{ formatTime(entry.timestamp) }}</span>
              <span class="ink-meta-tag">
                {{ KIND_LABEL[entry.kind] }}
              </span>
              <span class="ink-badge" :class="STATUS_CLASS[entry.status]">
                {{ STATUS_LABEL[entry.status] }}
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

          <div class="ink-log-summary-right" @click.stop>
            <InkButton
              variant="secondary"
              size="sm"
              title="复制脱敏诊断 JSON"
              aria-label="复制脱敏诊断 JSON"
              data-ink-action="copy-log-json"
              @click="handleCopyEntry(entry)"
            >
              <SvgIcon name="copy" :size="13" />
              <span>复制 JSON</span>
            </InkButton>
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
          <!-- Stage 1: LLM Detail -->
          <template v-if="entry.kind === 'llm' && entry.llmDetail">
            <div class="ink-kv-grid">
              <div class="ink-kv-item">
                <span class="ink-kv-label">请求 URL</span>
                <span class="ink-kv-value">{{ entry.llmDetail.url }}</span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">模型</span>
                <span class="ink-kv-value">{{ entry.llmDetail.model || '未记录' }}</span>
              </div>
              <div class="ink-kv-item">
                <span class="ink-kv-label">传输模式</span>
                <span class="ink-kv-value">{{ entry.llmDetail.stream ? '流式 (SSE)' : '非流式' }}</span>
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
              <span class="ink-detail-label">发送消息 (messages)</span>
              <pre class="ink-code-block">{{ formatJson(entry.llmDetail.messages) }}</pre>
            </div>

            <div v-if="entry.llmDetail.rawResponse !== undefined" class="ink-detail-block">
              <span class="ink-detail-label">模型原始回复 (rawResponse)</span>
              <pre class="ink-code-block">{{ entry.llmDetail.rawResponse }}</pre>
            </div>

            <div v-if="entry.llmDetail.parsedDraft !== undefined" class="ink-detail-block">
              <span class="ink-detail-label">解析后的结构化草稿 (parsedDraft)</span>
              <pre class="ink-code-block">{{ formatJson(entry.llmDetail.parsedDraft) }}</pre>
            </div>

            <div v-if="entry.llmDetail.errorRaw" class="ink-detail-block">
              <span class="ink-detail-label">报错原文 (errorRaw)</span>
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
              <span class="ink-detail-label">实际发送 Payload（已脱敏）</span>
              <pre class="ink-code-block">{{ formatJson(entry.imageDetail.payload) }}</pre>
            </div>

            <div v-if="entry.imageDetail.errorRaw" class="ink-detail-block">
              <span class="ink-detail-label">报错原文 (errorRaw)</span>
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
              <span class="ink-detail-label">报错原文 (errorRaw)</span>
              <pre class="ink-code-block">{{ entry.ttsDetail.errorRaw }}</pre>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
