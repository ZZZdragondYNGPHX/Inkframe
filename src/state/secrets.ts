import { tryGetStContext } from '../st/context';
import type { STAccountStorage } from '../st/types';

const STORAGE_KEY = 'sceneweave_secrets_v1';
const SCOPE_KEY = 'sceneweave_secret_scope_v1';

export function getSecretStorageScope(...args: [storage?: STAccountStorage | null]): string | undefined {
  const storage = args.length === 0 ? tryGetStContext()?.accountStorage : args[0];
  if (!storage) return undefined;
  let scope = storage.getItem(SCOPE_KEY)?.trim();
  if (!scope) {
    scope = crypto.randomUUID();
    storage.setItem(SCOPE_KEY, scope);
  }
  return scope;
}

export function scopedLocalStorageKey(base: string, ...args: [scope?: string]): string {
  const scope = args.length === 0 ? getSecretStorageScope() : args[0];
  return scope ? base + ':' + encodeURIComponent(scope) : base;
}

const sensitiveKeyPattern = '(?:(?:[a-z0-9]+[_-])*(?:(?:api|subscription|private|secret|access|auth)[_-]?key|(?:auth|access|refresh|id)[_-]?token|auth[_-]?value|proxy[_-]?password|password|passwd|client[_-]?secret|secrets?)|authorization|token|cookie|set[_-]?cookie)';
const sensitiveKey = new RegExp(`^${sensitiveKeyPattern}$`, 'i');
const sensitiveText = new RegExp(`(?:^|[^A-Za-z0-9_-])${sensitiveKeyPattern}["']?\\s*[:=]`, 'i');
// A transport error can cut a quoted credential anywhere, including after a backslash.
const quotedCredential = String.raw`"(?:\\[\s\S]|[^"\\])*(?:"|\\?$)|'(?:\\[\s\S]|[^'\\])*(?:'|\\?$)`;
const textCredential = new RegExp(String.raw`(?<![A-Za-z0-9_-])(["']?${sensitiveKeyPattern}["']?\s*[:=]\s*)(?:(?:Bearer|Basic|Token)\s+)?(${quotedCredential}|[^\s&#"'<>;,，。；}\]]+)`, 'gi');
// In serialized JSON a literal backslash takes four slashes and an embedded quote takes three.
const escapedSpace = String.raw`(?:\s|\\[nrt])*`;
const escapedJsonCredential = new RegExp(String.raw`(\\"${sensitiveKeyPattern}\\"${escapedSpace}[:=]${escapedSpace}\\")(?:\\{4}|\\{3}"|[^\r\n])*?(?=\\"|[\r\n]|$)`, 'gi');
const cookieCredential = /((?:^|[^A-Za-z0-9_-])(?:set[_-]?cookie|cookie)\s*:[ \t]*)[^\r\n<>]+/gi;
// HTTP auth-scheme is a token. Parameter lists (Digest, AWS, etc.) can span the whole header.
const httpToken = "[!#$%&'*+.^_`|~a-z0-9-]+";
const authParams = String.raw`${httpToken}[ \t]*=[ \t]*(?=[^=\s])[^\r\n<>]+`;
const authValue = String.raw`${quotedCredential}|[\x21-\x7e][^\s"'<>;,，。；}\]]*`;
const authorizationCredential = new RegExp(String.raw`(?<![\w-])(["']?authorization["']?[ \t]*[:=][ \t]*)${httpToken}[ \t]+(?:${authParams}|${authValue})`, 'gi');
const queryKey = `(?:${sensitiveKeyPattern}|key|sig(?:nature)?|x-(?:amz|goog)-(?:signature|credential|security-token))`;
const queryPrefix = `(?:\\?|&(?:amp;)?)${queryKey}=`;
const queryCredential = new RegExp(`(${queryPrefix})[^&#\\s"'<>]+`, 'gi');
const urlCredential = new RegExp(`https?:\\/\\/[^/@\\s]+@|${queryPrefix}`, 'i');
const bearerOrTokenCredential = /\bBearer\s+[^\s"'<>;,}]+|\b(?:(?:sk|pst)-|lat_tk_)[A-Za-z0-9_.-]+/i;

export function readSecrets(...args: [scope?: string]): Record<string, string> {
  const scope = args.length === 0 ? getSecretStorageScope() : args[0];
  const raw = localStorage.getItem(scopedLocalStorageKey(STORAGE_KEY, scope));
  if (raw === null) return {};
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.values(parsed).some(value => typeof value !== 'string')) throw new Error('本地密钥库格式无效');
  return parsed as Record<string, string>;
}
export function getSecret(connectionId: string): string { return readSecrets()[connectionId] ?? ''; }
export function setSecret(connectionId: string, value: string, ...args: [scope?: string]): void {
  const scope = args.length === 0 ? getSecretStorageScope() : args[0];
  const secrets = readSecrets(scope);
  if (value.trim()) Object.defineProperty(secrets, connectionId, { value: value.trim(), enumerable: true, configurable: true, writable: true });
  else delete secrets[connectionId];
  localStorage.setItem(scopedLocalStorageKey(STORAGE_KEY, scope), JSON.stringify(secrets));
}
export function deleteSecret(connectionId: string, ...args: [scope?: string]): void {
  if (args.length === 0) setSecret(connectionId, '');
  else setSecret(connectionId, '', args[0]);
}
export function isSecretField(key: string): boolean { return sensitiveKey.test(key); }
export function containsSecretText(text: string): boolean {
  const decoded = text.replace(/\\u([a-f0-9]{4})/gi, (_match, code: string) => String.fromCharCode(parseInt(code, 16))).replace(/\\(["'])/g, '$1');
  return sensitiveText.test(decoded) || urlCredential.test(decoded) || bearerOrTokenCredential.test(decoded);
}

export function snapshotStoredSecrets(): string[] {
  return Object.values(readSecrets()).filter(Boolean);
}

export function sanitizeSecrets<T>(value: T, extraSecrets: readonly string[] = []): T {
  const stored = [...new Set([...snapshotStoredSecrets(), ...extraSecrets.filter(Boolean)])].sort((a, b) => b.length - a.length);
  const seen = new WeakSet<object>();
  const cleanString = (text: string): string => {
    if (stored.includes(text)) return '***';
    if (/^\s*[[{"]/.test(text)) {
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { /* Partial JSON and prose are redacted below. */ }
      if (parsed !== null && typeof parsed === 'object') return JSON.stringify(walk(parsed));
      if (typeof parsed === 'string') return JSON.stringify(cleanString(parsed));
    }
    text = text.replace(/^([ \t]*data:[ \t]*)([[{"].*)$/gm, (_, prefix: string, frame: string) => prefix + cleanString(frame));
    for (const secret of stored) {
      if (secret.length >= 6) text = text.split(secret).join('***');
    }
    return text.replace(escapedJsonCredential, '$1***')
      .replace(cookieCredential, '$1***')
      .replace(authorizationCredential, '$1***')
      .replace(queryCredential, '$1***')
      .replace(textCredential, (_, prefix: string, value: string) =>
        prefix + (value.startsWith('"') ? '"***"' : value.startsWith("'") ? "'***'" : '***'))
      .replace(/\bBearer\s+[^\s"'<>;,}]+/gi, 'Bearer ***')
      .replace(/\b(?:(?:sk|pst)-|lat_tk_)[A-Za-z0-9_.-]+/gi, '***')
      .replace(/(https?:\/\/)[^/@\s]+@/gi, '$1***@');
  };
  const walk = (entry: unknown): unknown => {
    if (typeof entry === 'string') return cleanString(entry);
    if (!entry || typeof entry !== 'object') return entry;
    if (seen.has(entry)) return '[Circular]';
    seen.add(entry);
    const result = Array.isArray(entry) ? entry.map(walk) : Object.fromEntries(Object.entries(entry).map(([key, item]) => [key, isSecretField(key) ? '***' : walk(item)]));
    seen.delete(entry);
    return result;
  };
  return walk(value) as T;
}

export function assertNoSecrets(value: unknown, stored: readonly string[] = []): void {
  if (typeof value === 'string' && (containsSecretText(value) || stored.some(secret => secret.length >= 6 && value.includes(secret)))) {
    throw new Error('配置含密钥字段或敏感请求头；请在本机密钥栏单独填写');
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (isSecretField(key)) throw new Error('导入配置含密钥字段；请在本机密钥栏单独填写');
    assertNoSecrets(child, stored);
  }
}
