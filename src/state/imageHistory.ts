import { reactive, ref } from 'vue';
import type { ImageHistoryEntry } from '../core/types';
import { isServerImagePath } from '../st/files';
import { tryGetStContext } from '../st/context';
import { settings } from './settings';

export const imageHistoryEntries = reactive<ImageHistoryEntry[]>([]);
export const imageHistoryLoaded = ref(false);
export const imageHistoryLoading = ref(false);
export const imageHistoryError = ref<string | null>(null);

let epoch = 0;
let database: IDBDatabase | undefined;
let databaseName: string | undefined;
let opening: Promise<IDBDatabase> | undefined;
let loading: Promise<ImageHistoryEntry[]> | undefined;
let writeTail: Promise<void> = Promise.resolve();
const transactions = new Set<IDBTransaction>();
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const sorted = (entries: ImageHistoryEntry[]) => entries.sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
const resetError = () => new DOMException('图片历史会话已重置', 'AbortError');
function assertEpoch(expected: number): void { if (expected !== epoch) throw resetError(); }
function reportError(error: unknown): void { imageHistoryError.value = error instanceof Error ? error.message : String(error); }

const HISTORY_SCOPE_KEY = 'inkframe_history_scope_v1';

function historyDatabaseName(): string {
  const storage = tryGetStContext()?.accountStorage;
  if (storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function') {
    let scope = storage.getItem(HISTORY_SCOPE_KEY)?.trim() ?? '';
    if (!scope) {
      scope = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      storage.setItem(HISTORY_SCOPE_KEY, scope);
    }
    return `inkframe-history:${encodeURIComponent(scope)}`;
  }
  return 'inkframe-history';
}

function syncDatabaseScope(): void {
  if (typeof indexedDB !== 'undefined' && databaseName !== undefined && databaseName !== historyDatabaseName()) resetImageHistoryState();
}

function openDatabase(expected: number): Promise<IDBDatabase> {
  assertEpoch(expected);
  const name = historyDatabaseName();
  if (databaseName !== name) {
    database?.close();
    database = undefined;
    opening = undefined;
    databaseName = name;
  }
  if (database) return Promise.resolve(database);
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('images', { keyPath: 'id' });
      store.createIndex('createdAt', 'createdAt');
    };
    request.onerror = () => reject(request.error ?? new Error('无法打开图片历史数据库'));
    request.onblocked = () => { blocked = true; reject(new Error('图片历史数据库被其他连接占用')); };
    request.onsuccess = () => {
      if (blocked || expected !== epoch || databaseName !== name || historyDatabaseName() !== name) { request.result.close(); reject(resetError()); return; }
      const connection = request.result;
      database = connection;
      connection.onversionchange = () => {
        connection.close();
        if (database === connection) { database = undefined; opening = undefined; }
      };
      resolve(database);
    };
  });
  return opening;
}

function transact<T>(db: IDBDatabase, mode: IDBTransactionMode, work: (store: IDBObjectStore, fail: (error: unknown) => void) => () => T,
  signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const transaction = db.transaction('images', mode);
    transactions.add(transaction);
    let failure: unknown;
    const fail = (error: unknown) => { failure = error; transaction.abort(); };
    const cancel = () => {
      try { fail(signal?.reason); }
      catch (error) {
        // A committed transaction may still be waiting for its completion event.
        if (!(error instanceof DOMException && error.name === 'InvalidStateError')) throw error;
      }
    };
    const cleanup = () => { transactions.delete(transaction); signal?.removeEventListener('abort', cancel); };
    signal?.addEventListener('abort', cancel, { once: true });
    transaction.oncomplete = () => { cleanup(); resolve(result()); };
    transaction.onabort = () => { cleanup(); reject(failure ?? transaction.error ?? new Error('图片历史事务已中止')); };
    // Request errors abort the transaction; publish only once the transaction settles.
    let result: () => T;
    try { result = work(transaction.objectStore('images'), fail); }
    catch (error) { fail(error); }
  });
}

export function loadImageHistory(options: { force?: boolean } = {}): Promise<ImageHistoryEntry[]> {
  syncDatabaseScope();
  if (loading) return loading;
  if (!options.force && imageHistoryLoaded.value) return Promise.resolve(imageHistoryEntries);
  const expected = epoch;
  imageHistoryLoading.value = true;
  imageHistoryError.value = null;
  loading = (async () => {
    try {
      let entries: ImageHistoryEntry[] = [...imageHistoryEntries];
      if (typeof indexedDB !== 'undefined') {
        const db = await openDatabase(expected);
        assertEpoch(expected);
        entries = await transact(db, 'readonly', store => {
          const request = store.getAll();
          return () => request.result as ImageHistoryEntry[];
        });
      }
      assertEpoch(expected);
      imageHistoryEntries.splice(0, imageHistoryEntries.length, ...sorted(entries));
      imageHistoryLoaded.value = true;
      return imageHistoryEntries;
    } catch (error) {
      if (expected === epoch) { reportError(error); opening = undefined; }
      throw error;
    }
  })().finally(() => {
    if (expected === epoch) { imageHistoryLoading.value = false; loading = undefined; }
  });
  return loading;
}

function enqueue<T>(mutate: (entries: ImageHistoryEntry[]) => HistoryMutation<T>, signal?: AbortSignal): Promise<T> {
  syncDatabaseScope();
  const expected = epoch;
  const pending = writeTail.then(async () => {
    assertEpoch(expected);
    signal?.throwIfAborted();
    await loadImageHistory();
    assertEpoch(expected);
    signal?.throwIfAborted();
    try {
      const result = await commit(expected, mutate, signal);
      assertEpoch(expected);
      imageHistoryError.value = null;
      return result;
    } catch (error) { if (expected === epoch && !signal?.aborted) reportError(error); throw error; }
  });
  writeTail = pending.then(() => {}, () => {});
  return pending;
}

function checkLimit(limit: number): void {
  if (!Number.isInteger(limit) || limit < 0) throw new Error('图片历史上限必须为非负整数');
}
function oldestUnstarred(entries: ImageHistoryEntry[], limit: number): string[] {
  checkLimit(limit);
  return sorted([...entries]).reverse().filter(entry => !entry.starred).slice(0, Math.max(0, entries.length - limit)).map(entry => entry.id);
}
interface HistoryMutation<T> {
  puts: ImageHistoryEntry[];
  deletes: string[];
  result: T;
}
async function commit<T>(expected: number, mutate: (entries: ImageHistoryEntry[]) => HistoryMutation<T>, signal?: AbortSignal): Promise<T> {
  assertEpoch(expected);
  const apply = (entries: ImageHistoryEntry[], store?: IDBObjectStore) => {
    const mutation = mutate(entries);
    const puts = new Map(mutation.puts.map(entry => [entry.id, clone(entry)]));
    const removed = new Set(mutation.deletes);
    for (const entry of puts.values()) store?.put(entry);
    for (const id of removed) store?.delete(id);
    const next = new Map(entries.map(entry => [entry.id, entry]));
    for (const [id, entry] of puts) next.set(id, entry);
    for (const id of removed) next.delete(id);
    return { entries: [...next.values()], result: mutation.result };
  };
  let committed: { entries: ImageHistoryEntry[]; result: T };
  if (typeof indexedDB !== 'undefined') {
    const db = await openDatabase(expected);
    assertEpoch(expected);
    committed = await transact(db, 'readwrite', (store, fail) => {
      const request = store.getAll();
      let result: typeof committed;
      request.onsuccess = () => {
        try { result = apply(request.result as ImageHistoryEntry[], store); }
        catch (error) { fail(error); }
      };
      return () => result;
    }, signal);
  } else {
    committed = apply([...imageHistoryEntries]);
  }
  assertEpoch(expected);
  imageHistoryEntries.splice(0, imageHistoryEntries.length, ...sorted(committed.entries));
  return committed.result;
}

export function recordImageHistory(input: Omit<ImageHistoryEntry, 'starred'> & { starred?: boolean }, maxEntries?: number,
  signal?: AbortSignal): Promise<ImageHistoryEntry> {
  if (!isServerImagePath(input.path)) return Promise.reject(new Error('图片历史必须使用有效的服务端图片路径'));
  const snapshot = clone(input);
  return enqueue(entries => {
    const existing = entries.find(entry => entry.id === snapshot.id);
    const entry: ImageHistoryEntry = { ...snapshot, starred: snapshot.starred ?? existing?.starred ?? false };
    const next = [...entries.filter(item => item.id !== entry.id), entry];
    return { puts: [entry], deletes: oldestUnstarred(next, maxEntries ?? settings.imageHistoryLimit), result: entry };
  }, signal);
}

export function toggleImageHistoryStar(id: string): Promise<boolean> {
  return enqueue(entries => {
    const existing = entries.find(entry => entry.id === id);
    const entry = existing && { ...existing, starred: !existing.starred };
    return { puts: entry ? [entry] : [], deletes: [], result: entry?.starred ?? false };
  });
}

export function deleteImageHistoryEntries(ids: string[]): Promise<number> {
  const requested = new Set(ids);
  return enqueue(entries => {
    const deletes = entries.filter(entry => requested.has(entry.id)).map(entry => entry.id);
    return { puts: [], deletes, result: deletes.length };
  });
}

export async function deleteImageHistoryEntry(id: string): Promise<boolean> {
  return (await deleteImageHistoryEntries([id])) > 0;
}

export function clearImageHistory(options: { keepStarred?: boolean } = {}): Promise<number> {
  const keepStarred = options.keepStarred;
  return enqueue(entries => {
    const deletes = entries.filter(entry => !keepStarred || !entry.starred).map(entry => entry.id);
    return { puts: [], deletes, result: deletes.length };
  });
}

export function pruneImageHistory(maxEntries: number): Promise<number> {
  return enqueue(entries => {
    const deletes = oldestUnstarred(entries, maxEntries);
    return { puts: [], deletes, result: deletes.length };
  });
}

export function resetImageHistoryState(options: { closeDb?: boolean } = {}): void {
  epoch++;
  for (const transaction of transactions) transaction.abort();
  transactions.clear();
  if (options.closeDb !== false) { database?.close(); database = undefined; databaseName = undefined; }
  opening = undefined;
  loading = undefined;
  writeTail = Promise.resolve();
  imageHistoryEntries.splice(0);
  imageHistoryLoaded.value = false;
  imageHistoryLoading.value = false;
  imageHistoryError.value = null;
}
