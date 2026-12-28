import { readFile, writeFile, rename, rm } from 'node:fs/promises';

const sourceUrl = 'https://www.plusapi.cn/api/pricing_new';
const outputPath = new URL('./prices.json', import.meta.url);
const routes = [
  ['claude-fable-5-2', 'Claude-Code-1', 'Claude-Code-2'],
  ['claude-opus-5-5', 'Kiro-Claude-1', 'Claude-Code-1'],
  ['claude-sonnet-5-5', 'Kiro-Claude-1', 'Claude-Code-1', 'Azure-Claude-1'],
  ['gpt-6.3-astra', 'Codex-Gpt-1', 'Codex-Gpt-2'],
  ['gpt-6.2-astra', 'Codex-Gpt-1', 'Codex-Gpt-2'],
  ['gpt-6.2-sol', 'Codex-Gpt-1', 'Codex-Gpt-2'],
  ['gemini-4-neon', 'Discounted-Gemini-2', 'Anti-Gemini-2'],
  ['gemini-4-carbon', 'Discounted-Gemini-2', 'Anti-Gemini-2'],
  ['gemini-4-hydrogen', 'Discounted-Gemini-2', 'Anti-Gemini-2'],
  ['gemini-3.8-flash', 'Discounted-Gemini-2', 'Vertex-Gemini-3'],
  ['gemini-2.5-flash', 'Anti-Gemini-2'],
  ['gemini-3.5-flash-lite', 'Anti-Gemini-2', 'Aistudio-Gemini-3'],
  ['doubao-seed-2-0-lite-260428', 'Doubao-2'],
  ['doubao-seed-2-1-pro-260915', 'Doubao-2'],
  ['gemini-3.5-flash', 'Vertex-Gemini-2', 'Vertex-Gemini-3'],
  ['deepseek-v4-pro-0813', 'deepseek-1', 'Self-Deployed-2'],
  ['gpt-4o-mini-2024-07-18', 'Azure-Gpt-1'],
  ['deepseek-v4.1-flash', 'Self-Deployed-1', 'Self-Deployed-2'],
  ['deepseek-v4-pro', 'Self-Deployed-1'],
  ['MiniMax-M4', 'Self-Deployed-1', 'Self-Deployed-2'],
  ['qwen4-max', 'Self-Deployed-2'],
  ['kimi-k3.1-pro', 'Self-Deployed-1'],
  ['grok-4.7', 'Cli-Grok-1'],
  ['glm-5.3', 'Self-Deployed-1'],
  ['glm-5.3-flash', 'Self-Deployed-1'],
];
const knownTariffFields = new Set([
  'model_name', 'description', 'cover_image', 'show_image_upload', 'tags',
  'model_type', 'vendor_id', 'quota_type', 'model_ratio', 'model_price',
  'owner_by', 'completion_ratio', 'cache_ratio', 'cache_creation_ratio',
  'cache_creation_5m_ratio', 'cache_creation_1h_ratio', 'cache_creation_12h_ratio',
  'step_ratios', 'enable_groups', 'supported_endpoint_types', 'audio_ratio',
  'sort_order', 'created_time', 'usage_count', 'translations', 'supports_web_search',
]);

function amount(value, label) {
  if (!Number.isFinite(value) || value < 0) throw Error('Invalid ' + label);
  return value;
}

function fee(base, ratio) {
  if (ratio == null) return null;
  return Number(amount(base * amount(ratio, 'ratio'), 'calculated price').toFixed(12));
}

function buildRows(feed, now) {
  if (feed.success !== true || !Array.isArray(feed.data) || !feed.group_ratio ||
      !feed.usable_group || !feed.group_model_ratio || !Array.isArray(feed.model_notices)) {
    throw Error('Unexpected public catalog structure.');
  }
  if (Object.keys(feed.group_model_ratio).length) {
    throw Error('Review group-specific model overrides before publishing.');
  }
  const rows = [];
  for (const [name, ...groups] of routes) {
    const matches = feed.data.filter(model => model.model_name === name);
    if (matches.length > 1) throw Error('Ambiguous model: ' + name);
    const model = matches[0];
    if (!model) continue;
    if (!Array.isArray(model.enable_groups)) throw Error('Invalid group list for ' + name);
    for (const group of groups) {
      if (!model.enable_groups.includes(group) || !Object.hasOwn(feed.usable_group, group)) continue;
      if (model.model_type !== '对话' || model.quota_type !== 0 || model.model_price !== 0 ||
          (Object.hasOwn(model, 'supports_web_search') && typeof model.supports_web_search !== 'boolean') ||
          Object.keys(model).some(field => !knownTariffFields.has(field))) {
        throw Error('Review changed pricing fields for ' + name);
      }
      const notices = feed.model_notices.filter(n => n.model === name && (!n.group || n.group === group));
      if (notices.some(n => n.type !== 'delist' || !Number.isFinite(Date.parse(n.effective_at)))) {
        throw Error('Review notice for ' + name);
      }
      if (notices.some(n => Date.parse(n.effective_at) <= now.getTime())) continue;
      const base = 2 * amount(model.model_ratio, 'model_ratio') * amount(feed.group_ratio[group], 'group_ratio');
      if (!base || model.completion_ratio == null) throw Error('Missing standard prices for ' + name);
      const note = ['普通文本，每百万 token 计价。仅列经核对的模型与分组。'];
      if (model.supports_web_search) note.push('不含联网搜索等工具费用。');
      if (group === 'Discounted-Gemini-2' && name.startsWith('gemini-4-')) {
        note.push('该分组曾观测到额外输入 token，预算请按实际用量日志核对。');
      }
      if (model.audio_ratio != null) {
        amount(model.audio_ratio, 'audio_ratio');
        note.push('该模型另列音频倍率，本行仅适用于文本，不含音频输入费用。');
      }
      if (model.step_ratios != null && !Array.isArray(model.step_ratios)) {
        throw Error('Review context pricing for ' + name);
      }
      if (model.step_ratios?.length) {
        const first = model.step_ratios[0];
        if (!Number.isSafeInteger(first?.step_size) || first.step_size <= 0 ||
            first.completion_step_size !== -1 || first.prompt_step_ratio !== 1 ||
            first.completion_step_ratio !== 1 || (model.cache_ratio != null && first.cache_step_ratio !== 1) ||
            first.prompt_thinking_step_ratio !== 0 || first.completion_thinking_step_ratio !== 0) {
          throw Error('Review first context tier for ' + name);
        }
        note.push(`单次请求输入不超过 ${first.step_size} token 时适用；超过该长度请按官网阶梯报价核算。`);
      }
      for (const n of notices) note.push('目录预告下架时间 ' + n.effective_at + '。');
      rows.push({
        group_name: group, model_name: name, enabled: true,
        input_price: fee(base, 1), output_price: fee(base, model.completion_ratio),
        cache_input_price: fee(base, model.cache_ratio),
        cache_create_price: fee(base, model.cache_creation_5m_ratio),
        cache_create_price_1h: fee(base, model.cache_creation_1h_ratio),
        note: note.join(''),
      });
    }
  }
  if (!rows.length) throw Error('No verified routes in upstream feed. Review catalog before replacing the published snapshot.');
  return rows;
}

const [localSource, asOf] = process.argv.slice(2);
const now = asOf ? new Date(asOf) : new Date();
if (!Number.isFinite(now.getTime())) throw Error('Invalid observation time');
let catalog;
if (localSource) {
  catalog = JSON.parse(await readFile(localSource, 'utf8'));
} else {
  const response = await fetch(sourceUrl, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error('Price source HTTP ' + response.status);
  catalog = await response.json();
}
const models = buildRows(catalog, now);
let previous;
try {
  previous = JSON.parse(await readFile(outputPath, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const result = {
  success: true, schema_version: '1.1',
  data: {
    site_name: '千流 API', site_domain: 'www.plusapi.cn', currency: 'USD',
    price_unit: 'per_1m_tokens', updated_at: now.toISOString(), models,
  },
};
if (previous?.data?.updated_at) {
  const sameDate = { ...result, data: { ...result.data, updated_at: previous.data.updated_at } };
  if (JSON.stringify(sameDate) === JSON.stringify(previous)) process.exit(0);
}
const temp = new URL('./prices.' + process.pid + '.tmp', outputPath);
try {
  await writeFile(temp, JSON.stringify(result, null, 2) + '\n', {flag: 'wx'});
  await rename(temp, outputPath);
} finally {
  await rm(temp, {force: true});
}
