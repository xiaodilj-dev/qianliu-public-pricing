# 千流 API 公开分组价目

[prices.json](prices.json) 提供按美元计价的普通文本 API 价格，每一行对应一个模型和一个分组。输入、输出、缓存读取及两种写入时长分别列价，单位均为每百万 token。没有公开报价的字段取 `null`。

当前收录 Claude、Gemini、DeepSeek、GPT 和 Qwen 的部分分组。视频秒数、视频 token、图片档位及长上下文等费用请在千流模型详情按实际规格核对。[千流模型广场](https://www.plusapi.cn/pricing)

**影像 API 预算。** 媒体价目按型号、分组及实际计费单位分列。顶层 `observed_on` 是最近一次采价日期，每个型号各有采价日和模型卡链接。只在分辨率、输入方式及其他条件相符时使用该档。其他组合请查模型卡。[下载媒体价目](media-prices.json)

| 型号 | 用哪项回执估价 | 对账示例（额度美元） |
| --- | --- | --- |
| [Nano Banana 2.1](https://www.plusapi.cn/pricing?keyword=banana) | `gemini-nano-banana-2.1`，`Discounted-Banana-1`，每次请求一张，1K / 2K / 4K 每计费次约 $0.0114 / $0.0171 / $0.0385 | 1K 先做 1 次，再分 4、8、16 次三批。若 29 次均计费，约 $0.3306。无图或超时先按请求编号核账 |
| Veo 3.1 Fast / Standard | 12 月 12 日暂未核到原分组，旧价移至 `historical_models` | 暂缓新试拍，请勿照旧价充值 |
| MiniMax Speech 2.8 Turbo / HD | `Hailuo-1`，预置音色合成。用账单中的计费字符数除以一万，再乘档位单价 | 一万计费字符，Turbo $0.3059，HD $0.5353。[同稿试音与对账](https://www.plusapi.cn/news/focus/314) |
| Vidu Q3 Turbo 首尾帧 | 按令牌的 `Vidu-1` 或 `Vidu-2` 分组、清晰度和秒数核价。两组共六档，[试拍与查账](https://www.plusapi.cn/news/focus/305) | 720p 五秒基础生成费分别为 $0.215 和 $0.287。每个已计费镜头均计入成本 |
| MiniMax H3 | 768P 纯文生视频。用回执的 `task.usage.output_seconds` 乘对应分组每输出秒单价 | 5 个计费输出秒，`Audio&Video-1` 约 $0.336，`Hailuo-2` 约 $0.36。2K 为 $0.546 和 $0.585 |
| Muse Video | `Special-Muse-Video-1`，每个请求秒约 $0.0353。用请求的 `seconds` 核价 | 请求 4 秒约 $0.1412。按接口文档，这一档交付 5 秒视频 |
| Muse Image | `Special-Muse-1`，按已计费的图片生成或编辑请求数核价 | 1 次约 $0.00529 |
| Seedream 5.5 | `Volcengine-image-2` 每张参考图单独计费，再按每张输出图的像素档位相加。省略尺寸时按 2K 档估算；拆层时底图和每层均计入输出 | 输入 2 张参考图、输出 3 张 1024 × 1024 图，约 $0.07752 |

Seedance 2.5 已暂停新试单与报价。已有任务仍可按原编号核账，旧价仅保存在 `historical_models`。[历史任务说明](https://www.plusapi.cn/news/focus/238)

**Nano Banana 2.1 pilot.** Pin `Discounted-Banana-1` and use `gemini-nano-banana-2.1` on `POST /v1/chat/completions`. Start with one 1K image. If the image and debit match, try separate batches of 4, 8 and 16 within your rate limit. At the public rate, 29 billed requests cost about $0.3306 in account credits. This estimate does not guarantee concurrency or cap spending. Disable automatic retries. Stop on a missing image or timeout and reconcile the request ID, image count, debit and any reversal before continuing. A 200 response alone does not settle the charge. [Check current rates](https://www.plusapi.cn/pricing?keyword=banana)

[注册 / Register](https://www.plusapi.cn/register) · [选择令牌分组 / Set token group](https://www.plusapi.cn/console/token) · [查实际扣款 / Usage log](https://www.plusapi.cn/console/log)

<details>
<summary>用虚构商品试一张 1K 图 · One paid 1K test with the native Gemini API</summary>

这是另一种接口。只选一种发送一次，避免重复扣费。千流是第三方网关。先确认令牌为 `Discounted-Banana-1`，再核对[当前价目](https://www.plusapi.cn/pricing?keyword=banana)。按 12 月 28 日展示价，1K 每计费次约 $0.0114 账户额度。关闭自动重试与跨组切换。用自己的客户端配置密钥，无需上传素材。

Use this native request **instead of** the chat call above. Send it once with a token pinned to `Discounted-Banana-1`. The 1K estimate is $0.0114 in prepaid credits per billed request. Keep your key in your client and disable retries and fallback. [Native request reference](https://docs.plusapi.cn/reference/v1/v1beta/models/gemini-nano-banana-2.1%3AgenerateContent?leaf=c%3A1791529101208)

`POST https://www.plusapi.cn/v1beta/models/gemini-nano-banana-2.1:generateContent`

```json
{
  "contents": [{"role": "user", "parts": [{"text": "One matte blue bottle with a yellow cap, centered on a plain white background. No lettering."}]}],
  "generationConfig": {
    "imageConfig": {"aspectRatio": "1:1", "imageSize": "1K"},
    "responseModalities": ["TEXT", "IMAGE"]
  },
  "response_format": "base64"
}
```

检查 `candidates[0].content.parts[]`，找到 `inlineData.data` 并确认能解码为图片。核对瓶身、瓶盖和账单。无图或超时先停，保留时间、请求编号和可用的 `responseId`，到[客服页](https://www.plusapi.cn/customersupport)核账。不要发送密钥。

Check for a decodable image in any part, then compare the output with the debit. If the image is missing or the request times out, stop and check the original log and any reversal. A no-image HTTP 200 charge remains unverified.

</details>

For Vidu Q3 Turbo first/last-frame clips, match `viduq3-turbo`, the token group and the resolution before multiplying by seconds. At 720p, a five-second clip is $0.215 in prepaid credits on `Vidu-1` or $0.287 on `Vidu-2`. Verify the final debit on the task receipt.

For a buyer pilot, select the exact `model_name`, `group_name` and matching tier. Muse Video bills the requested duration, MiniMax H3 bills output seconds, and Muse Image bills requests. Seedream uses the units shown above. Both Veo 3.1 rates are historical pending route verification. MiniMax speech synthesis bills characters. Veo and Seedance entries in `historical_models` are for past receipts only. A missing tier or usage field leaves the estimate unknown. Reconcile the amount with the debit and any refund for the same job before comparing suppliers. [Media price file](media-prices.json) · [Four-second Muse pilot](https://www.plusapi.cn/news/focus/458) · [Paid pilot and receipt guide](https://www.plusapi.cn/news/focus/359)

**Gemini 2.5 Flash 迁移。** 如果任务还在向 `gemini-2.5-flash` 重试，请先暂停队列，在客户端把 `model` 改为 `gemini-3.5-flash-lite`。用同一枚令牌请求 `GET /v1/models` 确认新型号可见，再用一条有标准答案的脱敏样本核对结果和实际扣费。

在 [prices.json](prices.json) 中同时筛选新型号和令牌的 `group_name`。按 2026 年 12 月 4 日的价目，1,000 次请求，每次含 2,000 个未缓存输入 token、300 个计费输出 token，假设无重试，`Anti-Gemini-2` 约需 0.263 额度美元，`Aistudio-Gemini-3` 约需 0.774。两组须分别估算。缓存、重试和实际输出长度都会改变账单。[分组价卡](https://www.plusapi.cn/pricing?keyword=gemini-3.5-flash-lite) · [客户端换模和故障排查](https://www.plusapi.cn/news/focus/351)

If an existing worker still requests `gemini-2.5-flash`, pause retries and update its configured model ID. Check that `gemini-3.5-flash-lite` appears in the model list for the same token before restarting the queue. Run one known-answer task and check its usage log first.

For a Sonnet 4.5 migration, filter by `model_name=claude-sonnet-5-5` and your token’s `group_name`. For example, a request with 10,000 uncached input tokens and 2,000 output tokens would use about **0.00918 USD in prepaid credits** on `Claude-Code-1` or **0.02294** on `Azure-Claude-1` at the November 28, 2026 rates. Cache reads and writes have their own prices. Use the current JSON row to recalculate before moving a workload. [Sonnet 5.5 group prices](https://www.plusapi.cn/pricing?keyword=claude-sonnet-5-5) · [Migration and billing example](https://www.plusapi.cn/news/focus/225)

For Qwen4 Max, select `model_name=qwen4-max` and `group_name=Self-Deployed-2`. Prices are in prepaid USD account credits per million tokens. For a text request with no caching, multiply uncached input tokens by `input_price` and output tokens by `output_price`, add the two amounts, then divide by one million. [Model and route pricing](https://www.plusapi.cn/pricing?keyword=qwen4-max)

更新程序读取千流的[公开价目](https://www.plusapi.cn/api/pricing_new)，按普通输入价 `2 × 模型倍率 × 分组倍率` 计算，输出和缓存费用再乘以各自的倍率。GitHub Actions 每天检查两次，价格或收录行变更时才更新文件。遇到新的计费字段或分组覆盖规则会停止更新，留待人工核对。`updated_at` 表示本文件上次变更时间。

## 在 LibreChat 试用分组报价

下载 [LibreChat 配置样例](librechat-qianliu.yaml)。已有 `librechat.yaml` 的团队可以把 `Qianliu` 这一项加到 `endpoints.custom`，保留其他设置，重启后由每位试用者在自己的 LibreChat 实例中输入 `Self-Deployed-1` 分组令牌。选 `deepseek-v4.1-flash` 或 `glm-5.3-flash`，先用一句虚构文本试问，再按千流使用日志里的实际输入、输出和缓存用量与[千流模型广场](https://www.plusapi.cn/pricing)里该型号的分组单价核对。

For self-hosted LibreChat, the [sample configuration](librechat-qianliu.yaml) lets each user supply their own Qianliu key. The two model IDs use Chat Completions. Conversation titles and summaries are disabled in this preset. Compare the usage receipt from a short paid test with the row for your model and group in [Qianliu’s live price catalog](https://www.plusapi.cn/pricing).
