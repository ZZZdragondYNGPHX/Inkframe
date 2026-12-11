import { beforeEach, describe, expect, it } from 'vitest';
import { deleteSecret, getSecret, isSecretField, sanitizeSecrets, setSecret } from '../../src/state/secrets';
import { addDebugLog, clearDebugLogs, debugLogs, exportDebugLogs, updateDebugLog } from '../../src/state/debugLog';

beforeEach(() => { localStorage.clear(); clearDebugLogs(); });
describe('本机密钥与脱敏日志', () => {
  it('保留所有对象键名，短密钥只脱敏整串相等值', () => {
    setSecret('short', 'nai'); setSecret('long', 'stored-long-secret');
    expect(sanitizeSecrets({ nai: 'nai', 'stored-long-secret': 'prefix nai suffix', apiKey: 0, token: '' })).toEqual({ nai: '***', 'stored-long-secret': 'prefix nai suffix', apiKey: '***', token: '***' });
    expect(sanitizeSecrets('prefix stored-long-secret suffix')).toBe('prefix *** suffix');
  });
  it.each(['X-API-Key', 'x_api_key', 'api-key', 'api_key', 'X-Auth-Token', 'Authorization', 'proxy_password', 'password', 'secret', 'token', 'access_token', 'refresh_token', 'auth_value', 'Cookie'])('统一脱敏敏感键、JSON、请求头与查询参数：%s', key => {
    expect(isSecretField(key)).toBe(true);
    const output = sanitizeSecrets({ [key]: 'field-credential', nested: JSON.stringify({ [key]: 'json-credential' }), escaped: JSON.stringify({ payload: JSON.stringify({ [key]: 'escaped-credential' }) }), header: `${key}: header-credential`, url: `https://user:pass@example.test/?${key}=query-credential` });
    expect(Object.keys(output)).toContain(key);
    for (const secret of ['field-credential', 'json-credential', 'escaped-credential', 'header-credential', 'user:pass', 'query-credential']) expect(JSON.stringify(output)).not.toContain(secret);
  });
  it('服务错误中的未知敏感请求头在日志写入与导出时均脱敏', () => {
    const id = addDebugLog({ kind: 'image', status: 'error', errorSummary: 'X-API-Key: "unregistered-key"\nAuthorization: Bearer unknown-auth\nCookie: session="unknown-cookie"; id=other-cookie' });
    updateDebugLog(id, { imageDetail: { backendType: 'comfyui', endpoint: 'http://localhost', modelOrWorkflow: 'workflow', payload: {}, errorRaw: '{"X-Auth-Token":"response-token","refresh_token":"refresh-secret"}' } });
    const output = exportDebugLogs(id);
    for (const secret of ['unregistered-key', 'unknown-auth', 'unknown-cookie', 'other-cookie', 'response-token', 'refresh-secret']) expect(output).not.toContain(secret);
    expect(output).toContain('X-API-Key');
  });
  it('嵌套 JSON 文本的敏感字段可包含数组、对象和转义引号，键名保持原样', () => {
    const source = JSON.stringify({ payload: JSON.stringify({ 'X-API-Key': ['array-secret', 'second-secret'], token: { value: 'object-secret' }, Authorization: 'escaped"quote-secret' }) });
    const result = JSON.parse(sanitizeSecrets(source));
    expect(JSON.parse(result.payload)).toEqual({ 'X-API-Key': '***', token: '***', Authorization: '***' });
  });
  it('密钥只保存在指定 localStorage 桶', () => {
    setSecret('connection', '  custom-secret  ');
    expect(getSecret('connection')).toBe('custom-secret');
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem('inkframe_secrets_v1')).toBe('{"connection":"custom-secret"}');
    deleteSecret('connection'); expect(getSecret('connection')).toBe('');
  });
  it('嵌套对象、已存任意密钥、Bearer/sk-/pst-、URL 和 JSON 字符串全部脱敏', () => {
    setSecret('a', 'custom-secret');
    const input = { text: 'custom-secret Bearer other-token sk-unknown pst-nai-key', apiKey: 'not-stored', nested: [{ url: 'https://x.example/path?token=not-stored', payload: '{"proxy_password":"json-secret"}' }] };
    const output = JSON.stringify(sanitizeSecrets(input));
    for (const secret of ['custom-secret', 'other-token', 'sk-unknown', 'pst-nai-key', 'not-stored', 'json-secret']) expect(output).not.toContain(secret);
    expect(output).toContain('***');
    expect(input.apiKey).toBe('not-stored');
  });
  it('日志最多 80 条，入队、更新与导出都执行脱敏', () => {
    for (let i = 0; i < 85; i++) addDebugLog({ id: `log-${i}`, kind: 'image', status: 'success', errorSummary: `entry ${i} sk-new-secret` });
    expect(debugLogs).toHaveLength(80);
    expect(debugLogs[0]?.id).toBe('log-5');
    expect(JSON.stringify(debugLogs)).not.toContain('sk-new-secret');
    updateDebugLog('log-84', { errorSummary: 'Bearer patch-secret' });
    expect(debugLogs[79]?.errorSummary).toBe('Bearer ***');
    debugLogs[79]!.errorSummary = 'later-known-secret';
    setSecret('later', 'later-known-secret');
    expect(exportDebugLogs('log-84')).not.toContain('later-known-secret');
    clearDebugLogs(); expect(debugLogs).toHaveLength(0);
  });
});
