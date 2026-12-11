import { reactive } from 'vue';
import type { DebugLogEntry } from '../core/types';
import { sanitizeSecrets } from './secrets';

export const debugLogs = reactive<DebugLogEntry[]>([]);
export function addDebugLog(entry: Omit<DebugLogEntry, 'id' | 'timestamp'> & Partial<Pick<DebugLogEntry, 'id' | 'timestamp'>>): string {
  const value = sanitizeSecrets({ ...entry, id: entry.id ?? crypto.randomUUID(), timestamp: entry.timestamp ?? Date.now() });
  debugLogs.push(value);
  if (debugLogs.length > 80) debugLogs.splice(0, debugLogs.length - 80);
  return value.id;
}
export function updateDebugLog(id: string, patch: Partial<Omit<DebugLogEntry, 'id' | 'timestamp'>>): void {
  const entry = debugLogs.find(log => log.id === id);
  if (entry) Object.assign(entry, sanitizeSecrets(patch));
}
export function clearDebugLogs(): void { debugLogs.splice(0); }
export function exportDebugLogs(id?: string): string {
  const value = id === undefined ? debugLogs : debugLogs.find(log => log.id === id);
  if (value === undefined) throw new Error('调试日志不存在');
  return JSON.stringify(sanitizeSecrets(value), null, 2);
}
