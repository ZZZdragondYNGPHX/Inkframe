import { reactive } from 'vue';
import { sanitizeDebugValue } from '../backends/imageMedia';
import type { DebugLogEntry } from '../core/types';
import { sanitizeSecrets, snapshotStoredSecrets } from './secrets';

export const debugLogs = reactive<DebugLogEntry[]>([]);
// Keep request credentials outside the reactive log and its serialized representation.
const logPinnedSecrets = new Map<string, string[]>();

export function sanitizeDebugFields<T extends object>(fields: T, id?: string): T {
  return sanitizeSecrets(sanitizeDebugValue(fields), id === undefined ? undefined : logPinnedSecrets.get(id)) as T;
}

export function sanitizeDebugText(text: string, id?: string): string {
  const clean = sanitizeSecrets(sanitizeDebugValue(text), id === undefined ? undefined : logPinnedSecrets.get(id));
  return typeof clean === 'string' ? clean : JSON.stringify(clean);
}

export function addDebugLog(entry: Omit<DebugLogEntry, 'id' | 'timestamp'> & Partial<Pick<DebugLogEntry, 'id' | 'timestamp'>>): string {
  const value = sanitizeDebugFields({ ...entry, id: entry.id ?? crypto.randomUUID(), timestamp: entry.timestamp ?? Date.now() });
  logPinnedSecrets.set(value.id, snapshotStoredSecrets());
  debugLogs.push(value);
  if (debugLogs.length > 80) {
    for (const removed of debugLogs.splice(0, debugLogs.length - 80)) logPinnedSecrets.delete(removed.id);
  }
  return value.id;
}
export function updateDebugLog(id: string, patch: Partial<Omit<DebugLogEntry, 'id' | 'timestamp'>>): void {
  const entry = debugLogs.find(log => log.id === id);
  if (entry) Object.assign(entry, sanitizeDebugFields(patch, id));
}
export function clearDebugLogs(): void {
  logPinnedSecrets.clear();
  debugLogs.splice(0);
}
export function exportDebugLogs(id?: string): string {
  const value = id === undefined ? debugLogs : debugLogs.find(log => log.id === id);
  if (value === undefined) throw new Error('调试日志不存在');
  const pinned = id === undefined ? [...logPinnedSecrets.values()].flat() : logPinnedSecrets.get(id);
  return JSON.stringify(sanitizeSecrets(sanitizeDebugValue(value), pinned), null, 2);
}
