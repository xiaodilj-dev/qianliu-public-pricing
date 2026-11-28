import { readFile, writeFile } from 'node:fs/promises';

const sourceUrl = 'https://www.plusapi.cn/api/pricing_new';
const outputPath = new URL('./prices.json', import.meta.url);
const routes = [
  ['Claude-Code-1', 'claude-fable-5-2'],
  ['Claude-Code-2', 'claude-fable-5-2'],
  ['Claude-Code-1', 'claude-sonnet-5-5'],
  ['Azure-Claude-1', 'claude-sonnet-5-5'],
  ['Anti-Gemini-2', 'gemini-2.5-flash'],
  ['Anti-Gemini-2', 'gemini-3.5-flash-lite'],
  ['deepseek-1', 'deepseek-v4-pro-0813'],
  ['Azure-Gpt-1', 'gpt-4o-mini'],
  ['Self-Deployed-2', 'qwen4-max'],
];
const knownTariffFields = new Set([
  'model_name', 'description', 'cover_image', 'show_image_upload', 'tags',
  'model_type', 'vendor_id', 'quota_type', 'model_ratio', 'model_price',
  'owner_by', 'completion_ratio', 'cache_ratio', 'cache_creation_5m_ratio',
  'cache_creation_1h_ratio', 'enable_groups', 'supported_endpoint_types',
  'sort_order', 'created_time', 'usage_count', 'translations',
]);

function amount(value, label) {
  if (!Number.isFinite(value) || value < 0) throw Error('Invalid ' + label);
  return value;
}

function fee(base, ratio) {
  if (ratio == null) return null;
  return Number((base * amount(ratio, 'ratio')).toFixed(12));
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
  for (const [group, name] of routes) {
    const matches = feed.data.filter(model => model.model_name === name);
    if (matches.length > 1) throw Error('Ambiguous model: ' + name);
    const model = matches[0];
    if (!model || !model.enable_groups.includes(group) || !Object.hasOwn(feed.usable_group, group)) continue;
    if (model.model_type !== '对话' || model.quota_type !== 0 || model.model_price !== 0 ||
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
await writeFile(outputPath, JSON.stringify(result, null, 2) + '\n');
