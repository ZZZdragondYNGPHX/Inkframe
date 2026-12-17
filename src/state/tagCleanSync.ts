import type { TextCleanRule } from '../core/types';
import { isValidCleanTagName } from '../core/textCleaner';
import { tryGetStContext } from '../st/context';
import type { STContext } from '../st/types';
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
export type ChronoWeaveRuleScope = 'effective' | 'global' | 'character';
export interface TagCleanPullOptions {
  scope?: ChronoWeaveRuleScope;
  characterKey?: string;
}
export interface ChronoWeaveScopeOverride {
  key: string;
  count: number;
}
export interface ChronoWeaveRuleScopes {
  activeCharacterKey: string | null;
  hasActiveOverride: boolean;
  globalCount: number;
  overrides: ChronoWeaveScopeOverride[];
}
export type ChronoWeaveBridgeScopes = ChronoWeaveRuleScopes;
export interface TagCleanSyncPayload {
  version: 1;
  source: 'sceneweave' | 'inkframe' | 'chronoweave';
  updatedAt: number;
  stripInvisibleChars: boolean;
  rules: SharedTagCleanRule[];
  scope?: 'global' | 'character';
  characterKey?: string;
}
export interface TagCleanBridgePlugin {
  id: TagCleanSyncPayload['source'];
  displayName: string;
  exportRules(options?: TagCleanPullOptions): TagCleanSyncPayload;
  listScopes?(): ChronoWeaveBridgeScopes;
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
export function resolveChronoWeaveCharacterKey(context: STContext | undefined): string | null {
  if (context?.groupId) return `group:${context.groupId}`;
  const id = context?.characterId;
  if (id === undefined || id === null || id === '') return null;
  const avatar = context?.characters?.[Number(id)]?.avatar;
  return typeof avatar === 'string' && avatar ? avatar : String(id);
}
function normalizeBridgeScopes(value: unknown): ChronoWeaveRuleScopes | null {
  if (!isObject(value) || !Array.isArray(value.overrides)) return null;
  const activeCharacterKey = typeof value.activeCharacterKey === 'string' && value.activeCharacterKey
    ? value.activeCharacterKey : null;
  const validCount = (count: unknown): count is number => typeof count === 'number' && Number.isSafeInteger(count) && count >= 0;
  const overrides: ChronoWeaveScopeOverride[] = [];
  for (const entry of value.overrides) {
    if (isObject(entry) && typeof entry.key === 'string' && entry.key && validCount(entry.count)) {
      overrides.push({ key: entry.key, count: entry.count });
    }
  }
  return {
    activeCharacterKey,
    hasActiveOverride: activeCharacterKey !== null && (typeof value.hasActiveOverride === 'boolean'
      ? value.hasActiveOverride : overrides.some(entry => entry.key === activeCharacterKey)),
    globalCount: validCount(value.globalCount) ? value.globalCount : 0,
    overrides,
  };
}
export function listChronoWeaveRuleScopes(): ChronoWeaveRuleScopes | null {
  const plugin = peer();
  if (typeof plugin?.listScopes === 'function') {
    try {
      const scopes = normalizeBridgeScopes(plugin.listScopes());
      if (scopes) return scopes;
    } catch { /* Fall back to settings snapshot when peer scope listing fails. */ }
  }
  const remote = peerSettings();
  if (!remote && !plugin) return null;
  const activeCharacterKey = resolveChronoWeaveCharacterKey(tryGetStContext());
  const overrides = Object.entries(isObject(remote?.characterRuleOverrides) ? remote.characterRuleOverrides : {})
    .flatMap(([key, rules]) => Array.isArray(rules) ? [{ key, count: rules.length }] : []);
  return {
    activeCharacterKey, hasActiveOverride: overrides.some(entry => entry.key === activeCharacterKey),
    globalCount: Array.isArray(remote?.tagRules) ? remote.tagRules.length : 0, overrides,
  };
}
function normalizeRules(rules: unknown): SharedTagCleanRule[] {
  if (!Array.isArray(rules)) throw new Error('标签清洗规则必须为数组');
  const result: SharedTagCleanRule[] = [], ids = new Set<string>();
  for (const entry of rules) {
    if (!isObject(entry) || typeof entry.id !== 'string' || !entry.id.trim() || ids.has(entry.id)
      || typeof entry.name !== 'string' || !entry.name.trim() || typeof entry.enabled !== 'boolean'
      || !['tag_name', 'custom_regex'].includes(String(entry.mode))
      || !['drop_block', 'unwrap_keep', 'extract_channel'].includes(String(entry.action))) continue;
    const tagName = typeof entry.tagName === 'string' ? entry.tagName.trim() : undefined;
    if (entry.mode === 'tag_name' && (!tagName || !isValidCleanTagName(tagName))) continue;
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
    if (tagName) rule.tagName = tagName;
    for (const key of ['pattern', 'flags', 'replaceWith', 'channelName'] as const) if (typeof entry[key] === 'string') rule[key] = entry[key];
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
    || (payload.scope !== undefined && payload.scope !== 'global' && payload.scope !== 'character')
    || (payload.characterKey !== undefined && typeof payload.characterKey !== 'string')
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
  const context = tryGetStContext();
  const { rules: previousRules, stripInvisibleChars } = settings.textCleaning;
  settings.textCleaning.rules = rules;
  settings.textCleaning.stripInvisibleChars = payload.stripInvisibleChars;
  try {
    if (context) saveSettings(context);
  } catch (error) {
    settings.textCleaning.rules = previousRules;
    settings.textCleaning.stripInvisibleChars = stripInvisibleChars;
    throw error;
  }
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
const missingOverride = '未找到该角色的 ChronoWeave 覆盖规则';
function settingsTarget(remote: RecordValue, { scope = 'effective', characterKey }: TagCleanPullOptions = {}) {
  if (scope !== 'global') {
    const activeKey = resolveChronoWeaveCharacterKey(tryGetStContext());
    const key = scope === 'character' ? characterKey ?? activeKey : activeKey;
    const overrides = remote.characterRuleOverrides;
    if (key !== null && isObject(overrides) && Object.hasOwn(overrides, key) && Array.isArray(overrides[key])) {
      return { scope: 'character', container: overrides, key } as const;
    }
    if (scope === 'character') throw new Error(missingOverride);
  }
  return { scope: 'global', container: remote, key: 'tagRules' } as const;
}
interface TagCleanPullResult {
  count: number;
  mode: 'bridge' | 'settings';
  scope: 'global' | 'character';
  characterKey?: string;
}
function pullFromSettings(remote: RecordValue, options: TagCleanPullOptions): TagCleanPullResult {
  const target = settingsTarget(remote, options);
  const rules = target.container[target.key];
  if (!Array.isArray(rules)) throw new Error('ChronoWeave 尚无可同步的标签清洗规则');
  assertNoSecrets(rules);
  const stripInvisibleChars = isObject(remote.compatibility) ? remote.compatibility.stripInvisibleChars ?? true : true;
  return { ...importRules({ version: 1, source: 'chronoweave', updatedAt: Date.now(),
    stripInvisibleChars: stripInvisibleChars as boolean, rules }), mode: 'settings', scope: target.scope,
    ...(target.scope === 'character' ? { characterKey: target.key } : {}) };
}
function bridgeOrigin(payload: TagCleanSyncPayload, options: TagCleanPullOptions): Pick<TagCleanPullResult, 'scope' | 'characterKey'> {
  const scope = payload?.scope ?? (payload?.characterKey ? 'character' : options.scope ?? 'effective');
  if (scope === 'global') return { scope: 'global' };
  const characterKey = payload?.characterKey ?? (options.scope === 'character' ? options.characterKey : undefined);
  if (characterKey) return { scope: 'character', characterKey };
  const scopes = listChronoWeaveRuleScopes();
  if (scope === 'effective' && !scopes?.hasActiveOverride) return { scope: 'global' };
  return { scope: 'character', characterKey: scopes?.activeCharacterKey ?? undefined };
}
export function pullTagCleanRulesFromChronoWeave(options: TagCleanPullOptions = {}): TagCleanPullResult {
  const plugin = peer();
  const scope = options.scope ?? 'effective';
  const supportsScopes = typeof plugin?.listScopes === 'function';
  // Legacy bridges ignore arguments and always export the effective rules.
  if (!plugin || (!supportsScopes && scope !== 'effective')) {
    const remote = peerSettings();
    if (remote) return pullFromSettings(remote, options);
    if (!plugin) throw new Error('未检测到 ChronoWeave，请先启用 ChronoWeave 插件');
    if (scope === 'character') throw new Error(missingOverride);
  }
  const payload = supportsScopes && (scope !== 'effective' || options.characterKey !== undefined)
    ? plugin.exportRules(options) : plugin.exportRules();
  const origin = bridgeOrigin(payload, options);
  if (!supportsScopes && scope === 'global' && origin.scope === 'character') {
    throw new Error('旧版 ChronoWeave 当前使用角色覆盖，无法读取全局规则');
  }
  return { ...importRules(payload), mode: 'bridge', ...origin };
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
  const target = settingsTarget(remote);
  const existing = target.container[target.key];
  assertNoSecrets(existing);
  const rules = preserveChannels(payload.rules, normalizeRules(existing ?? []));
  const hadTarget = Object.hasOwn(target.container, target.key);
  const previousRules = target.container[target.key];
  const hadCompatibility = Object.hasOwn(remote, 'compatibility');
  const previousCompatibility = remote.compatibility;
  target.container[target.key] = rules.map(({ builtin, ...rule }) => ({ ...rule, ...(builtin !== undefined ? { builtIn: builtin } : {}) }));
  if (target.scope === 'global') {
    remote.compatibility = { ...(isObject(remote.compatibility) ? remote.compatibility : {}), stripInvisibleChars: payload.stripInvisibleChars };
  }
  try {
    tryGetStContext()?.saveSettingsDebounced?.();
  } catch (error) {
    if (hadTarget) target.container[target.key] = previousRules;
    else delete target.container[target.key];
    if (target.scope === 'global') {
      if (hadCompatibility) remote.compatibility = previousCompatibility;
      else delete remote.compatibility;
    }
    throw error;
  }
  return { count: rules.length, mode: 'settings' };
}
