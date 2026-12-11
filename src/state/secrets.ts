const STORAGE_KEY = 'inkframe_secrets_v1';
const sensitiveKeyPattern = '(?:(?:[a-z0-9]+[_-])*(?:(?:api|subscription|private|secret|access|auth)[_-]?key|auth[_-]?token|access[_-]?token|refresh[_-]?token|auth[_-]?value|proxy[_-]?password|password|secrets?)|authorization|token|cookie|set[_-]?cookie)';
const sensitiveKey = new RegExp(`^${sensitiveKeyPattern}$`, 'i');
const sensitiveText = new RegExp(`(?:^|[^A-Za-z0-9_-])${sensitiveKeyPattern}["']?\\s*:`, 'i');
const jsonCredential = new RegExp(`(["'])(${sensitiveKeyPattern})\\1(\\s*:\\s*)(?:"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|[^,\\s}\\]]+)`, 'gi');
const escapedJsonCredential = new RegExp(`(\\\\"${sensitiveKeyPattern}\\\\"\\s*:\\s*\\\\")[\\s\\S]*?(?=\\\\")`, 'gi');
const headerCredential = new RegExp(`((?:^|[^A-Za-z0-9_-])${sensitiveKeyPattern}\\s*:[ \\t]*)([^\\r\\n<>]+)`, 'gi');
const queryCredential = new RegExp(`([?&](?:${sensitiveKeyPattern}|key)=)[^&#\\s"'<>]*`, 'gi');
const urlCredential = new RegExp(`https?:\\/\\/[^/@\\s]+@|[?&](?:${sensitiveKeyPattern}|key)=`, 'i');
const bearerOrTokenCredential = /\bBearer\s+[^\s"'<>;,}]+|\b(?:sk|pst)-[A-Za-z0-9_.-]+/i;

export function readSecrets(): Record<string, string> {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return {};
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.values(parsed).some(value => typeof value !== 'string')) throw new Error('本地密钥库格式无效');
  return parsed as Record<string, string>;
}
export function getSecret(connectionId: string): string { return readSecrets()[connectionId] ?? ''; }
export function setSecret(connectionId: string, value: string): void {
  const secrets = readSecrets();
  if (value.trim()) Object.defineProperty(secrets, connectionId, { value: value.trim(), enumerable: true, configurable: true, writable: true });
  else delete secrets[connectionId];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(secrets));
}
export function deleteSecret(connectionId: string): void { setSecret(connectionId, ''); }
export function isSecretField(key: string): boolean { return sensitiveKey.test(key); }
export function containsSecretText(text: string): boolean {
  const decoded = text.replace(/\\u([a-f0-9]{4})/gi, (_match, code: string) => String.fromCharCode(parseInt(code, 16))).replace(/\\(["'])/g, '$1');
  return sensitiveText.test(decoded) || urlCredential.test(decoded) || bearerOrTokenCredential.test(decoded);
}

export function sanitizeSecrets<T>(value: T): T {
  const stored = Object.values(readSecrets()).filter(Boolean).sort((a, b) => b.length - a.length);
  const seen = new WeakSet<object>();
  const cleanString = (text: string): string => {
    if (stored.includes(text)) return '***';
    if (/^\s*[[{"]/.test(text)) {
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { /* Partial JSON and prose are redacted below. */ }
      if (parsed !== null && typeof parsed === 'object') return JSON.stringify(walk(parsed));
      if (typeof parsed === 'string') return JSON.stringify(cleanString(parsed));
    }
    for (const secret of stored) {
      if (secret.length >= 6) text = text.split(secret).join('***');
    }
    return text.replace(escapedJsonCredential, '$1***')
      .replace(jsonCredential, (_match, quote: string, key: string, separator: string) => `${quote}${key}${quote}${separator}"***"`)
      .replace(headerCredential, '$1***')
      .replace(/\bBearer\s+[^\s"'<>;,}]+/gi, 'Bearer ***')
      .replace(/\b(?:sk|pst)-[A-Za-z0-9_.-]+/g, '***')
      .replace(/(https?:\/\/)[^/@\s]+@/gi, '$1***@')
      .replace(queryCredential, '$1***');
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

export function assertNoSecrets(value: unknown): void {
  if (typeof value === 'string' && containsSecretText(value)) throw new Error('配置含密钥字段或敏感请求头；请在本机密钥栏单独填写');
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (isSecretField(key)) throw new Error('导入配置含密钥字段；请在本机密钥栏单独填写');
    assertNoSecrets(child);
  }
}
