import type { TextCleanRule } from '../core/types';
import { isValidCleanTagName } from '../core/textCleaner';
import { tryGetStContext } from '../st/context';
import { assertNoSecrets } from './secrets';
import { saveSettings, settings } from './settings';

export const TAG_CLEAN_BRIDGE_KEY = '__ST_TAG_CLEAN_BRIDGE__';
export interface SharedTagCleanRule {
  id: string;
  name: string;
  enabled: boolean;
  builtin?: boolean;
  mode: 'tag_name' | 'custom_regex';
  tagName?: string;
  pattern?: string;
  flags?: string;
  action: 'drop_block' | 'unwrap_keep' | 'extract_channel';
  channelName?: string;
  replaceWith?: string;
  order: number;
}
export interface TagCleanSyncPayload {
  version: 1;
  source: 'sceneweave' | 'inkframe' | 'chronoweave';
  updatedAt: number;
  stripInvisibleChars: boolean;
  rules: SharedTagCleanRule[];
}
export interface TagCleanBridgePlugin {
  id: TagCleanSyncPayload['source'];
  displayName: string;
  exportRules(): TagCleanSyncPayload;
  importRules(payload: TagCleanSyncPayload): Promise<{ count: number }> | { count: number };
}

type RecordValue = Record<string, unknown>;
const isObject = (value: unknown): value is RecordValue => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
function bridge(): RecordValue | undefined {
  const value = (globalThis as RecordValue)[TAG_CLEAN_BRIDGE_KEY];
  return isObject(value) ? value : undefined;
}
function peer(): TagCleanBridgePlugin | undefined {
  const value = bridge()?.chronoweave;
  return isObject(value) && typeof value.exportRules === 'function' && typeof value.importRules === 'function' ? value as unknown as TagCleanBridgePlugin : undefined;
}
function peerSettings(): RecordValue | undefined {
  const extensions = tryGetStContext()?.extensionSettings;
  return isObject(extensions?.chronoweave) ? extensions.chronoweave : isObject(extensions?.memograph) ? extensions.memograph : undefined;
}
function normalizeRules(rules: unknown): SharedTagCleanRule[] {
  if (!Array.isArray(rules)) throw new Error('标签清洗规则必须为数组');
  const result: SharedTagCleanRule[] = [], ids = new Set<string>();
  for (const entry of rules) {
    if (!isObject(entry) || typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id)
      || typeof entry.name !== 'string' || !entry.name.trim() || typeof entry.enabled !== 'boolean'
      || !['tag_name', 'custom_regex'].includes(String(entry.mode))
      || !['drop_block', 'unwrap_keep', 'extract_channel'].includes(String(entry.action))) continue;
    if (entry.mode === 'tag_name' && (typeof entry.tagName !== 'string' || !isValidCleanTagName(entry.tagName))) continue;
    if (['tagName', 'pattern', 'flags', 'replaceWith', 'channelName'].some(key => entry[key] !== undefined && typeof entry[key] !== 'string')) continue;
    const builtin = entry.builtin ?? entry.builtIn;
    if (builtin !== undefined && typeof builtin !== 'boolean') continue;
    if (entry.order !== undefined && (typeof entry.order !== 'number' || !Number.isFinite(entry.order))) continue;
    if (entry.mode === 'custom_regex') {
      if (typeof entry.pattern !== 'string' || !entry.pattern.trim()) continue;
      try { new RegExp(entry.pattern, entry.flags as string | undefined); } catch { continue; }
    }
    const rule: SharedTagCleanRule = {
      id: entry.id, name: entry.name, enabled: entry.enabled, mode: entry.mode as SharedTagCleanRule['mode'],
      action: entry.action as SharedTagCleanRule['action'], order: typeof entry.order === 'number' ? entry.order : (result.length + 1) * 10,
      ...(builtin !== undefined ? { builtin } : {}),
    };
    for (const key of ['tagName', 'pattern', 'flags', 'replaceWith', 'channelName'] as const) if (typeof entry[key] === 'string') rule[key] = entry[key];
    result.push(rule); ids.add(rule.id);
  }
  return result.sort((a, b) => a.order - b.order).map((rule, index) => ({ ...rule, order: (index + 1) * 10 }));
}
export function toSharedTagCleanRules(rules: TextCleanRule[]): SharedTagCleanRule[] {
  return normalizeRules(rules);
}
export function fromSharedTagCleanRules(rules: SharedTagCleanRule[]): TextCleanRule[] {
  return normalizeRules(rules).map(({ channelName: _channelName, ...rule }) => ({ ...rule, action: rule.action === 'extract_channel' ? 'drop_block' : rule.action }));
}
function validatePayload(payload: TagCleanSyncPayload): void {
  assertNoSecrets(payload);
  if (!isObject(payload) || payload.version !== 1 || !['sceneweave', 'inkframe', 'chronoweave'].includes(payload.source)
    || typeof payload.updatedAt !== 'number' || !Number.isFinite(payload.updatedAt)
    || typeof payload.stripInvisibleChars !== 'boolean' || !Array.isArray(payload.rules)) throw new Error('标签清洗同步数据格式无效');
}
function exportRules(): TagCleanSyncPayload {
  // Older ChronoWeave versions only accept the original source ID.
  const payload: TagCleanSyncPayload = { version: 1, source: 'inkframe', updatedAt: Date.now(),
    stripInvisibleChars: settings.textCleaning.stripInvisibleChars, rules: toSharedTagCleanRules(settings.textCleaning.rules) };
  assertNoSecrets(payload);
  return payload;
}
function importRules(payload: TagCleanSyncPayload): { count: number } {
  validatePayload(payload);
  const rules = fromSharedTagCleanRules(payload.rules);
  settings.textCleaning.rules = rules;
  settings.textCleaning.stripInvisibleChars = payload.stripInvisibleChars;
  const context = tryGetStContext();
  if (context) saveSettings(context);
  return { count: rules.length };
}
export function registerInkframeTagCleanBridge(): () => void {
  const registry = bridge() ?? {};
  (globalThis as RecordValue)[TAG_CLEAN_BRIDGE_KEY] = registry;
  const plugin: TagCleanBridgePlugin = { id: 'sceneweave', displayName: 'SceneWeave', exportRules, importRules };
  const legacy: TagCleanBridgePlugin = { ...plugin, id: 'inkframe' };
  registry.sceneweave = plugin;
  registry.inkframe = legacy;
  return () => {
    const current = bridge();
    if (current?.sceneweave === plugin) delete current.sceneweave;
    if (current?.inkframe === legacy) delete current.inkframe;
  };
}
export function detectChronoWeavePeer(): { available: boolean; mode: 'bridge' | 'settings' | 'none' } {
  const mode = peer() ? 'bridge' : peerSettings() ? 'settings' : 'none';
  return { available: mode !== 'none', mode };
}
export function pullTagCleanRulesFromChronoWeave(): { count: number; mode: 'bridge' | 'settings' } {
  const plugin = peer();
  if (plugin) return { ...importRules(plugin.exportRules()), mode: 'bridge' };
  const remote = peerSettings();
  if (!remote) throw new Error('未检测到 ChronoWeave，请先启用 ChronoWeave 插件');
  assertNoSecrets(remote.tagRules);
  const stripInvisibleChars = isObject(remote.compatibility) ? remote.compatibility.stripInvisibleChars ?? true : true;
  return { ...importRules({ version: 1, source: 'chronoweave', updatedAt: Date.now(),
    stripInvisibleChars: stripInvisibleChars as boolean, rules: remote.tagRules as SharedTagCleanRule[] }), mode: 'settings' };
}
const builtinChannels = new Map([['updatevariable', 'mvu'], ['update_variable', 'mvu'], ['status', 'status'], ['lk_status', 'status']]);

/** Keep the peer's extraction channels when overwriting its cleaning rules, including built-in rules whose IDs differ. */
function preserveChannels(rules: SharedTagCleanRule[], existing: SharedTagCleanRule[]): SharedTagCleanRule[] {
  const channels = existing.filter(other => other.action === 'extract_channel');
  return rules.map(rule => {
    const previous = channels.find(other => other.id === rule.id)
      ?? channels.find(other => rule.mode === 'tag_name' && other.mode === 'tag_name'
        && other.tagName?.toLowerCase() === rule.tagName?.toLowerCase());
    const channelName = previous?.channelName ?? (rule.mode === 'tag_name' ? builtinChannels.get(rule.tagName?.toLowerCase() ?? '') : undefined);
    return rule.action === 'drop_block' && (previous || channelName)
      ? { ...rule, action: 'extract_channel', ...(channelName !== undefined ? { channelName } : {}) } : rule;
  });
}
export async function pushTagCleanRulesToChronoWeave(): Promise<{ count: number; mode: 'bridge' | 'settings' }> {
  const plugin = peer(), payload = exportRules();
  if (plugin) {
    const previous = plugin.exportRules();
    validatePayload(previous);
    payload.rules = preserveChannels(payload.rules, normalizeRules(previous.rules));
    return { ...await plugin.importRules(payload), mode: 'bridge' };
  }
  const remote = peerSettings();
  if (!remote) throw new Error('未检测到 ChronoWeave，请先启用 ChronoWeave 插件');
  assertNoSecrets(remote.tagRules);
  const rules = preserveChannels(payload.rules, normalizeRules(remote.tagRules ?? []));
  remote.tagRules = rules.map(({ builtin, ...rule }) => ({ ...rule, ...(builtin !== undefined ? { builtIn: builtin } : {}) }));
  remote.compatibility = { ...(isObject(remote.compatibility) ? remote.compatibility : {}), stripInvisibleChars: payload.stripInvisibleChars };
  tryGetStContext()?.saveSettingsDebounced?.();
  return { count: rules.length, mode: 'settings' };
}
