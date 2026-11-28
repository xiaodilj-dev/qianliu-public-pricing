# 千流 API 公开分组价目

[prices.json](prices.json) 提供按美元计价的普通文本 API 价格，每一行对应一个模型和一个分组。输入、输出、缓存读取及两种写入时长分别列价，单位均为每百万 token。没有公开报价的字段取 `null`。

当前收录 Claude、Gemini、DeepSeek、GPT 和 Qwen 的部分分组。视频秒数、视频 token、图片档位及长上下文等费用请在千流模型详情按实际规格核对。[千流模型广场](https://www.plusapi.cn/pricing)

**Gemini 同组换模预算。** 在 `prices.json` 里选择 `group_name` 为 `Anti-Gemini-2` 的行。按 2026 年 11 月 29 日的价目，一个月累计 1 亿个未缓存输入 token、1,000 万个计费输出 token，`gemini-2.5-flash` 约需 10.7289 额度美元，`gemini-3.5-flash-lite` 约需 10.7250。可先取同一条虚构业务样本比较返回结果，再按用量日志中的实际 token 数核价。若某行消失，请在模型广场复核该型号及分组是否仍在列。[换模样例与账单核对](https://www.plusapi.cn/news/focus/274)

For a Sonnet 4.5 migration, filter by `model_name=claude-sonnet-5-5` and your token’s `group_name`. For example, a request with 10,000 uncached input tokens and 2,000 output tokens would use about **0.00918 USD in prepaid credits** on `Claude-Code-1` or **0.02294** on `Azure-Claude-1` at the November 28, 2026 rates. Cache reads and writes have their own prices. Use the current JSON row to recalculate before moving a workload. [Sonnet 5.5 group prices](https://www.plusapi.cn/pricing?keyword=claude-sonnet-5-5) · [Migration and billing example](https://www.plusapi.cn/news/focus/225)

For Qwen4 Max, select `model_name=qwen4-max` and `group_name=Self-Deployed-2`. Prices are in prepaid USD account credits per million tokens. For a text request with no caching, multiply uncached input tokens by `input_price` and output tokens by `output_price`, add the two amounts, then divide by one million. [Model and route pricing](https://www.plusapi.cn/pricing?keyword=qwen4-max)

更新程序读取千流的[公开价目](https://www.plusapi.cn/api/pricing_new)，按普通输入价 `2 × 模型倍率 × 分组倍率` 计算，输出和缓存费用再乘以各自的倍率。GitHub Actions 每天检查两次，价格或收录行变更时才更新文件。遇到新的计费字段或分组覆盖规则会停止更新，留待人工核对。`updated_at` 表示本文件上次变更时间。
