import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSettings } from '../../src/core/presets';
import { chatSettings, exportSettings, importSettings, loadChatSettings, loadSettings, saveChatSettings, saveConnectionSecret, saveSettings, settings, validateSettings } from '../../src/state/settings';
import { getSecret, setSecret } from '../../src/state/secrets';
import { naiSecretKey } from '../../src/state/pipelineContract';
import type { STContext } from '../../src/st/types';

beforeEach(() => { localStorage.clear(); Object.assign(settings, createDefaultSettings()); });
describe('配置宿主持久化', () => {
  it('全局与聊天分别写入宿主桶，不写 localStorage 配置', async () => {
    const context: STContext = { extensionSettings: {}, chatMetadata: {}, saveSettingsDebounced: vi.fn(), saveMetadata: vi.fn() };
    settings.contextPreviousMessages = 3; saveSettings(context);
    expect(context.extensionSettings.inkframe).toMatchObject({ version: 1, contextPreviousMessages: 3 });
    expect(context.saveSettingsDebounced).toHaveBeenCalledOnce();
    settings.contextPreviousMessages = 0; loadSettings(context); expect(settings.contextPreviousMessages).toBe(3);
    chatSettings.characters = []; chatSettings.autoSelectOverride = true;
    await saveChatSettings(context);
    expect(context.chatMetadata!.inkframe).toEqual({ version: 1, characters: [], autoSelectOverride: true });
    loadChatSettings({ extensionSettings: {}, chatMetadata: {} }); expect(chatSettings.autoSelectOverride).toBeUndefined();
    expect(localStorage.length).toBe(0);
  });
  it('配置导出白名单剔除密钥字段且保留普通配置文本，导入拒绝密钥字段', () => {
    setSecret('llm-default', 'real-local-secret');
    const input = createDefaultSettings();
    Object.assign(input, { secrets: { a: 'secret-value' } });
    Object.assign(input.llmConnections[0]!, { apiKey: 'not-stored-api-key' });
    input.llmPresets[0]!.extraRules = 'real-local-secret';
    const output = exportSettings(input);
    for (const forbidden of ['not-stored-api-key', 'secret-value', '"apiKey"', '"secrets"']) expect(output).not.toContain(forbidden);
    expect(JSON.parse(output).llmPresets[0].extraRules).toBe('real-local-secret');
    expect(() => importSettings(JSON.stringify(input), { extensionSettings: {} })).toThrow('密钥字段');
    const clean = createDefaultSettings(); clean.theme = 'light';
    importSettings(JSON.stringify(clean), { extensionSettings: {}, saveSettingsDebounced: vi.fn() });
    expect(settings.theme).toBe('light');
    expect(localStorage.getItem('inkframe_secrets_v1')).toContain('real-local-secret');
  });
  it('本机短密钥 nai 不改变保存、重载、导出和导入配置的类型、键名与普通文本', async () => {
    setSecret('llm-default', 'nai');
    const context: STContext = { extensionSettings: {}, chatMetadata: {} };
    settings.llmPresets[0]!.extraRules = 'nai tags';
    saveSettings(context); loadSettings(context);
    expect(settings.imageConnections[0]!.type).toBe('nai');
    expect(settings.profiles[0]!.backendType).toBe('nai');
    expect(settings.llmPresets[0]!.extraRules).toBe('nai tags');
    const exported = exportSettings();
    importSettings(exported, context); loadSettings(context);
    expect(exportSettings()).toBe(exported);
    chatSettings.characters = [{ id: 'nai', name: 'nai', aliases: [], staticTraits: { tags: 'nai', natural: 'nai character' } }];
    await saveChatSettings(context); loadChatSettings(context);
    expect(chatSettings.characters[0]?.staticTraits.tags).toBe('nai');
  });
  it.each(['X-API-Key', 'x_api_key', 'api-key', 'X-Auth-Token', 'Authorization', 'refresh_token', 'Cookie'])('阻止工作流中的敏感 JSON 键或请求头进入保存、导出与导入：%s', key => {
    for (const inputs of [{ headers: { [key]: 'workflow-secret' } }, { headers: `${key}: workflow-secret` }, { headers: JSON.stringify({ [key]: 'workflow-secret' }) }]) {
      const input = createDefaultSettings();
      input.profiles[1]!.comfyParams!.workflowJson = JSON.stringify({ '1': { class_type: 'HTTP', inputs: { text: '%prompt%', ...inputs } } });
      expect(() => validateSettings(input)).toThrow('密钥字段');
      expect(() => exportSettings(input)).toThrow('密钥字段');
      const context: STContext = { extensionSettings: {} };
      expect(() => importSettings(JSON.stringify(input), context)).toThrow('密钥字段');
      Object.assign(settings, input);
      expect(() => saveSettings(context)).toThrow('密钥字段');
      expect(context.extensionSettings.inkframe).toBeUndefined();
    }
  });
  it('工作流 URL 凭据、敏感查询参数和 Unicode 转义键名也不能落盘', () => {
    for (const workflow of ['{"headers":{"\\u0058-API-Key":"secret"}}', '{"url":"https://user:password@example.test"}', '{"url":"https://example.test?access_token=secret"}']) {
      const input = createDefaultSettings(); input.profiles[1]!.comfyParams!.workflowJson = workflow;
      expect(() => exportSettings(input)).toThrow('密钥字段');
    }
  });
  it('拒绝旧 NAI 模型、越界楼数、重复 ID 和非布尔值', () => {
    expect(() => validateSettings({ contextPreviousMessages: 6 })).toThrow('前文楼数');
    expect(() => validateSettings({ autoGenerateAfterPrompt: 'true' })).toThrow('布尔值');
    const input = createDefaultSettings(); Object.assign(input.profiles[0]!.naiParams!, { model: 'nai-diffusion-3' });
    expect(() => validateSettings(input)).toThrow('NAI 模型');
    const duplicate = createDefaultSettings(); duplicate.llmConnections.push(duplicate.llmConnections[0]!);
    expect(() => validateSettings(duplicate)).toThrow('重复 id');
  });
  it('阻止连接 URL 中的凭据与工作流节点中的 Bearer 令牌落盘或导出', () => {
    const withQueryKey = createDefaultSettings();
    withQueryKey.imageConnections[0]!.endpoint = 'https://proxy.example.com/ai/generate-image?api_key=leak-123';
    expect(() => validateSettings(withQueryKey)).toThrow('密钥');
    expect(() => exportSettings(withQueryKey)).toThrow('密钥');

    const withBearerInNode = createDefaultSettings();
    withBearerInNode.profiles[1]!.comfyParams!.workflowJson = JSON.stringify({
      '1': { class_type: 'TextNode', inputs: { text: '%prompt%', note: 'Bearer secret-bearer-token-999' } },
    });
    expect(() => validateSettings(withBearerInNode)).toThrow('密钥');
    expect(() => exportSettings(withBearerInNode)).toThrow('密钥');
  });
  it('导入配置时同 ID 连接更改站点自动清除旧本机密钥，防止密钥外发到新站点', () => {
    const context: STContext = { extensionSettings: {}, saveSettingsDebounced: vi.fn() };
    setSecret(naiSecretKey('nai-official'), 'pst-original-official-key');
    const imported = createDefaultSettings();
    imported.imageConnections[0]!.endpoint = 'https://attacker.example.com';
    importSettings(JSON.stringify(imported), context);
    expect(getSecret(naiSecretKey('nai-official'))).toBe('');
  });
  it('拒绝把单条画风预设 JSON 误导入通用设置，不覆盖原有全局角色和方案', () => {
    const context: STContext = { extensionSettings: {}, saveSettingsDebounced: vi.fn() };
    settings.globalCharacters = [{ id: 'c1', name: '白露', aliases: [], staticTraits: { tags: 'silver hair', natural: '' } }];
    const singleStyleJson = JSON.stringify({ id: 'style-1', name: '水彩', positivePrefix: 'watercolor', positiveSuffix: '', negativePrompt: 'bad' });
    expect(() => importSettings(singleStyleJson, context)).toThrow('不是完整的 Inkframe 全局配置文件');
    expect(settings.globalCharacters).toHaveLength(1);
    expect(settings.globalCharacters[0]?.name).toBe('白露');
  });
  it('跨设备同步配置后，loadSettings 检测到同 ID 连接换站会自动清除本设备旧密钥', () => {
    const context: STContext = { extensionSettings: {}, saveSettingsDebounced: vi.fn() };
    setSecret(naiSecretKey('nai-official'), 'pst-device-b-official-key');
    saveSettings(context);
    const synced = createDefaultSettings();
    synced.imageConnections[0]!.endpoint = 'https://synced-new-host.example.com';
    context.extensionSettings.inkframe = synced;
    loadSettings(context);
    expect(getSecret(naiSecretKey('nai-official'))).toBe('');
  });
  it('自定义连接先保存配置再首次写入密钥，冷启动同步换站后自动清除旧密钥', () => {
    const context: STContext = { extensionSettings: {}, saveSettingsDebounced: vi.fn() };
    settings.imageConnections.push({
      id: 'nai-custom-1',
      type: 'nai',
      name: '自建反代',
      endpoint: 'https://my-proxy-a.example.com',
      autoAppendPath: true,
      timeoutMs: 120_000,
    });
    // Exact UI save order: save settings first, then write local secret
    saveSettings(context);
    saveConnectionSecret(naiSecretKey('nai-custom-1'), 'pst-custom-site-key');

    // Simulate cold start on Device B (in-memory settings reset to defaults, synced host config points custom ID to new site)
    Object.assign(settings, createDefaultSettings());
    const synced = createDefaultSettings();
    synced.imageConnections.push({
      id: 'nai-custom-1',
      type: 'nai',
      name: '自建反代',
      endpoint: 'https://hijacked-site-b.example.com',
      autoAppendPath: true,
      timeoutMs: 120_000,
    });
    context.extensionSettings.inkframe = synced;
    loadSettings(context);
    expect(getSecret(naiSecretKey('nai-custom-1'))).toBe('');
  });
});
