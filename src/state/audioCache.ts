import { ref } from 'vue';
import type { AudioCandidate, AudioFormat } from '../core/types';
import { tryGetStContext } from '../st/context';
import { settings } from './settings';

export interface AudioCacheRecord {
  key: string;
  bytes: Uint8Array;
  mimeType: AudioCandidate['mimeType'];
  extension: AudioFormat;
  byteLength: number;
  createdAt: number;
  lastAccessedAt: number;
  starred?: boolean;
  chatId?: string;
  messageId?: number;
  swipeId?: string;
  segmentId?: string;
}

type Metadata = Omit<AudioCacheRecord, 'bytes'>;
interface CacheStore {
  all(): Promise<Metadata[]>;
  get(key: string): Promise<Metadata | undefined>;
  bytes(key: string): Promise<Uint8Array | undefined>;
  put(meta: Metadata, bytes?: Uint8Array): void;
  remove(key: string): void;
}

const scopeKey = 'inkframe_audio_cache_scope_v1';
export const audioCacheRevision = ref(0);
const memory = new Map<string, Map<string, AudioCacheRecord>>();
let epoch = 0;
let scope: string | undefined;
let database: IDBDatabase | undefined;
let active: IDBTransaction | undefined;
let writeTail: Promise<void> = Promise.resolve();
let lastAccess = 0;
const resetError = () => new DOMException('音频缓存会话已重置', 'AbortError');

function databaseName(): string {
  const storage = tryGetStContext()?.accountStorage;
  if (!storage) return 'inkframe-audio-cache';
  let id = storage.getItem(scopeKey)?.trim();
  if (!id) {
    id = crypto.randomUUID();
    storage.setItem(scopeKey, id);
  }
  return 'inkframe-audio-cache:' + encodeURIComponent(id);
}

function abortTransaction(tx: IDBTransaction): void {
  try { tx.abort(); }
  catch (error) {
    // Commit may already have finished while the completion event is pending.
    if (!(error instanceof DOMException && error.name === 'InvalidStateError')) throw error;
  }
}

function invalidate(closeDb: boolean): void {
  epoch++;
  if (active) abortTransaction(active);
  active = undefined;
  if (closeDb) {
    database?.close();
    database = undefined;
    scope = undefined;
  }
  writeTail = Promise.resolve();
  lastAccess = 0;
}

export function resetAudioCacheState(options: { closeDb?: boolean } = {}): void {
  invalidate(options.closeDb !== false);
  memory.clear();
  audioCacheRevision.value++;
}

function openDatabase(name: string, expected: number): Promise<IDBDatabase> {
  if (database) return Promise.resolve(database);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      request.result.createObjectStore('metadata', { keyPath: 'key' });
      request.result.createObjectStore('audio');
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => { blocked = true; reject(new Error('音频缓存数据库被其他连接占用')); };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked || epoch !== expected || name !== databaseName()) {
        db.close();
        reject(resetError());
        return;
      }
      database = db;
      db.onversionchange = () => {
        db.close();
        if (database === db) database = undefined;
      };
      resolve(db);
    };
  });
}

function read<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// The metadata and audio stores commit together. Stats, pruning and LRU touches never rewrite audio.
function transact<T>(db: IDBDatabase, mode: IDBTransactionMode, work: (store: CacheStore) => Promise<T>, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['metadata', 'audio'], mode);
    active = tx;
    const meta = tx.objectStore('metadata');
    const audio = tx.objectStore('audio');
    const cancel = () => abortTransaction(tx);
    const cleanup = () => {
      if (active === tx) active = undefined;
      signal?.removeEventListener('abort', cancel);
    };
    signal?.addEventListener('abort', cancel, { once: true });
    let result: T;
    let failure: unknown;
    tx.oncomplete = () => { cleanup(); resolve(result); };
    tx.onabort = () => { cleanup(); reject(signal?.reason ?? failure ?? tx.error ?? resetError()); };
    work({
      all: () => read(meta.getAll()),
      get: key => read(meta.get(key)),
      bytes: key => read(audio.get(key)),
      put: (row, bytes) => { meta.put(row); if (bytes) audio.put(bytes, row.key); },
      remove: key => { meta.delete(key); audio.delete(key); },
    }).then(value => { result = value; }, error => { failure = error; cancel(); });
  });
}

function memoryStore(rows: Map<string, AudioCacheRecord>): CacheStore {
  return {
    all: async () => [...rows.values()],
    get: async key => rows.get(key),
    bytes: async key => rows.get(key)?.bytes.slice(),
    put: (row, bytes) => rows.set(row.key, { ...row, bytes: bytes ?? rows.get(row.key)!.bytes }),
    remove: key => rows.delete(key),
  };
}

function enqueue<T>(mode: IDBTransactionMode, work: (store: CacheStore) => Promise<T>, signal?: AbortSignal): Promise<T> {
  const name = databaseName();
  if (scope !== undefined && scope !== name) invalidate(true);
  scope = name;
  const expected = epoch;
  const check = () => {
    signal?.throwIfAborted();
    if (expected !== epoch || databaseName() !== name) throw resetError();
  };
  const pending = writeTail.then(async () => {
    check();
    if (typeof indexedDB === 'undefined') {
      const rows = memory.get(name) ?? new Map<string, AudioCacheRecord>();
      const staged = mode === 'readwrite' ? new Map(rows) : rows;
      const result = await work(memoryStore(staged));
      check();
      if (mode === 'readwrite') memory.set(name, staged);
      return result;
    }
    const db = await openDatabase(name, expected);
    check();
    const result = await transact(db, mode, work, signal);
    check();
    return result;
  });
  writeTail = pending.then(() => {}, () => {});
  return pending;
}

// Publish only after the transaction commits. LRU touches do not change availability.
function cacheChanged<T extends number | boolean>(result: T): T {
  if (result) audioCacheRevision.value++;
  return result;
}

function budget(limitMb: number): number {
  if (!Number.isFinite(limitMb) || limitMb < 0) throw new Error('音频缓存上限必须为非负数');
  return Math.floor(limitMb * 1024 * 1024);
}

function evict(store: CacheStore, entries: Metadata[], limit: number): number {
  let excess = entries.reduce((total, row) => total + row.byteLength, 0) - limit;
  if (excess <= 0) return 0;
  const candidates = entries.filter(row => !row.starred)
    .sort((a, b) => a.lastAccessedAt - b.lastAccessedAt || a.createdAt - b.createdAt);
  let count = 0;
  for (const row of candidates) {
    if (excess <= 0) break;
    store.remove(row.key);
    excess -= row.byteLength;
    count++;
  }
  return count;
}

export async function putAudioCache(record: AudioCacheRecord, limitMb = settings.ttsCacheLimitMb ?? 200, signal?: AbortSignal): Promise<boolean> {
  signal?.throwIfAborted();
  if (!record.key.trim() || !record.bytes.byteLength) throw new Error('缓存键和音频内容不能为空');
  const limit = budget(limitMb);
  const { bytes, ...meta } = record;
  meta.byteLength = bytes.byteLength;
  if (meta.byteLength > limit) return false;
  const snapshot = new Uint8Array(bytes);
  return enqueue('readwrite', async store => {
    const entries = await store.all();
    meta.starred ??= entries.find(row => row.key === meta.key)?.starred;
    const others = entries.filter(row => row.key !== meta.key);
    const remaining = limit - meta.byteLength;
    if (others.reduce((sum, row) => sum + (row.starred ? row.byteLength : 0), 0) > remaining) return false;
    evict(store, others, remaining);
    lastAccess = Math.max(lastAccess, meta.lastAccessedAt);
    store.put(meta, snapshot);
    return true;
  }, signal).then(cacheChanged);
}

export function getAudioCache(key: string, signal?: AbortSignal): Promise<AudioCacheRecord | undefined> {
  return enqueue('readwrite', async store => {
    const row = await store.get(key);
    if (!row) return undefined;
    const bytes = await store.bytes(key);
    if (!bytes) throw new Error('音频缓存缺少对应字节');
    lastAccess = Math.max(Date.now(), lastAccess + 1, row.lastAccessedAt + 1);
    const updated = { ...row, lastAccessedAt: lastAccess };
    store.put(updated);
    return { ...updated, bytes };
  }, signal);
}

export function hasAudioCache(key: string, signal?: AbortSignal): Promise<boolean> {
  return enqueue('readonly', async store => !!await store.get(key), signal);
}

export function deleteAudioCache(keys: readonly string[], signal?: AbortSignal): Promise<number> {
  const requested = new Set(keys);
  return enqueue('readwrite', async store => {
    const rows = (await store.all()).filter(row => requested.has(row.key));
    for (const row of rows) store.remove(row.key);
    return rows.length;
  }, signal).then(cacheChanged);
}

export function clearAudioCache(options: { keepStarred?: boolean; signal?: AbortSignal } = {}): Promise<number> {
  return enqueue('readwrite', async store => {
    const rows = (await store.all()).filter(row => !options.keepStarred || !row.starred);
    for (const row of rows) store.remove(row.key);
    return rows.length;
  }, options.signal).then(cacheChanged);
}

export function getAudioCacheStats(signal?: AbortSignal): Promise<{ count: number; totalBytes: number }> {
  return enqueue('readonly', async store => {
    const rows = await store.all();
    return { count: rows.length, totalBytes: rows.reduce((sum, row) => sum + row.byteLength, 0) };
  }, signal);
}

export function pruneAudioCache(limitMb: number, signal?: AbortSignal): Promise<number> {
  return enqueue('readwrite', async store => evict(store, await store.all(), budget(limitMb)), signal).then(cacheChanged);
}
