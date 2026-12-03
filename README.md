# 千流 API 公开分组价目

[prices.json](prices.json) 提供按美元计价的普通文本 API 价格，每一行对应一个模型和一个分组。输入、输出、缓存读取及两种写入时长分别列价，单位均为每百万 token。没有公开报价的字段取 `null`。

当前收录 Claude、Gemini、DeepSeek、GPT 和 Qwen 的部分分组。视频秒数、视频 token、图片档位及长上下文等费用请在千流模型详情按实际规格核对。[千流模型广场](https://www.plusapi.cn/pricing)

**影像 API 预算。** 媒体价目按型号、分组及实际计费单位分列。顶层 `observed_on` 是最近一次采价日期，每个型号各有采价日和模型卡链接。只在分辨率、输入方式及其他条件相符时使用该档。其他组合请查模型卡。[下载媒体价目](media-prices.json)

| 型号 | 用哪项回执估价 | 对账示例（额度美元） |
| --- | --- | --- |
| Veo 3.1 Fast / Standard | `Discounted-Gemini-2` 每个已计费的 8 秒任务 | Fast 12 次约 $1.29；Standard 12 次约 $1.7208 |
| Seedance 2.5 Flash / Standard | `Seedance-2`，720p、无参考视频。用成功回执的 `usage.completion_tokens` 乘对应档位单价，再除以一百万 | 同为 108,000 个计费视频 token，Flash 约 $0.83538，Standard 约 $1.276992 |
| MiniMax H3 | `Hailuo-2`，768P 纯文生视频。用回执的 `task.usage.output_seconds` 乘每输出秒单价 | 5 个计费输出秒约 $0.39 |
| Muse Video | `Special-Muse-Video-1`，每个请求秒约 $0.0382。用请求的 `seconds` 核价 | 请求 4 秒约 $0.153。按接口文档，这一档交付 5 秒视频 |
| Muse Image | `Special-Muse-1`，按已计费的图片生成或编辑请求数核价 | 1 次约 $0.00574 |
| Seedream 5.5 | `doubao-image-2` 每张参考图单独计费，再按每张输出图的像素档位相加。省略尺寸时按 2K 档估算；拆层时底图和每层均计入输出 | 输入 2 张参考图、输出 3 张 1024 × 1024 图，约 $0.08398 |

For a buyer pilot, select the exact `model_name`, `group_name` and matching tier. Muse Video bills the requested duration, MiniMax H3 bills output seconds, and Muse Image bills requests. Veo, Seedance and Seedream use the units shown above. A missing tier or usage field leaves the estimate unknown. Reconcile the amount with the debit and any refund for the same job before comparing suppliers. [Media price file](media-prices.json) · [Four-second Muse pilot](https://www.plusapi.cn/news/focus/458) · [Paid pilot and receipt guide](https://www.plusapi.cn/news/focus/359)

**Gemini 同组换模预算。** 在 `prices.json` 里选择 `group_name` 为 `Anti-Gemini-2` 的行。按 2026 年 11 月 29 日的价目，一个月累计 1 亿个未缓存输入 token、1,000 万个计费输出 token，`gemini-2.5-flash` 约需 10.7289 额度美元，`gemini-3.5-flash-lite` 约需 10.7250。可先取同一条虚构业务样本比较返回结果，再按用量日志中的实际 token 数核价。若某行消失，请在模型广场复核该型号及分组是否仍在列。[换模样例与账单核对](https://www.plusapi.cn/news/focus/274)

For a Sonnet 4.5 migration, filter by `model_name=claude-sonnet-5-5` and your token’s `group_name`. For example, a request with 10,000 uncached input tokens and 2,000 output tokens would use about **0.00918 USD in prepaid credits** on `Claude-Code-1` or **0.02294** on `Azure-Claude-1` at the November 28, 2026 rates. Cache reads and writes have their own prices. Use the current JSON row to recalculate before moving a workload. [Sonnet 5.5 group prices](https://www.plusapi.cn/pricing?keyword=claude-sonnet-5-5) · [Migration and billing example](https://www.plusapi.cn/news/focus/225)

For Qwen4 Max, select `model_name=qwen4-max` and `group_name=Self-Deployed-2`. Prices are in prepaid USD account credits per million tokens. For a text request with no caching, multiply uncached input tokens by `input_price` and output tokens by `output_price`, add the two amounts, then divide by one million. [Model and route pricing](https://www.plusapi.cn/pricing?keyword=qwen4-max)

更新程序读取千流的[公开价目](https://www.plusapi.cn/api/pricing_new)，按普通输入价 `2 × 模型倍率 × 分组倍率` 计算，输出和缓存费用再乘以各自的倍率。GitHub Actions 每天检查两次，价格或收录行变更时才更新文件。遇到新的计费字段或分组覆盖规则会停止更新，留待人工核对。`updated_at` 表示本文件上次变更时间。

## 在 LibreChat 试用分组报价

下载 [LibreChat 配置样例](librechat-qianliu.yaml)。已有 `librechat.yaml` 的团队可以把 `Qianliu` 这一项加到 `endpoints.custom`，保留其他设置，重启后由每位试用者在自己的 LibreChat 实例中输入 `Self-Deployed-1` 分组令牌。选 `deepseek-v4.1-flash` 或 `glm-5.3-flash`，先用一句虚构文本试问，再按千流使用日志里的实际输入、输出和缓存用量与[千流模型广场](https://www.plusapi.cn/pricing)里该型号的分组单价核对。

For self-hosted LibreChat, the [sample configuration](librechat-qianliu.yaml) lets each user supply their own Qianliu key. The two model IDs use Chat Completions. Conversation titles and summaries are disabled in this preset. Compare the usage receipt from a short paid test with the row for your model and group in [Qianliu’s live price catalog](https://www.plusapi.cn/pricing).
