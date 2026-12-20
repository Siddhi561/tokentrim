# Pricing Sources

All prices are USD per 1M tokens, standard paid rates, global routing. Not included: Fast or Priority modes, regional premiums, tool or grounding fees. The engine assumes prompts under the long-context limits (Haiku 5.5: 100K tokens, OpenAI: 272K tokens). Where a provider offers no feature the data stores null and the engine gives no saving.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — same URL — checked 2026-12-15
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K) — same URL — checked 2026-12-15
- Prompt caching (5-minute write / read): Fable 5.2 $10 / $0.20, Sonnet 5.5 $2.50 / $0.10, Haiku 5.5 $0.125 / $0.01 per 1M tokens — same URL — checked 2026-12-15
- Batch: 50% off input and output, and it stacks with caching — same URL — checked 2026-12-15

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — same URL — checked 2026-12-15
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — same URL — checked 2026-12-15
- Prompt caching (30-minute write / read): Astra $10 / $0.40, Sol $2.50 / $0.10, Luna $0.125 / $0.01 per 1M tokens — same URL — checked 2026-12-15
- Batch: 50% off standard — same URL — checked 2026-12-15
- OpenAI has no 5-minute write option, so the engine uses the 30-minute price.

## Google Gemini
- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 4 Neon: input $3 / output $15 per 1M tokens — same URL — checked 2026-12-15
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — same URL — checked 2026-12-15
- Caching: implicit only, so no write fee today. Read price: Carbon $0.20, Neon $0.15, Hydrogen $0.075 per 1M tokens — same URL — checked 2026-12-15
- Batch: 50% off standard — same URL — checked 2026-12-15
- From 2027-01-12, cache writes on Gemini 4 cost 1.25x the input rate. The data will need updating then.

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 / cached input $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — same URL — checked 2026-12-16
- Ministral 3 (3B): input $0.10 / output $0.10 per 1M tokens — same URL — checked 2026-12-16
- No cache write fee is listed. Cached input is not listed for Small 4 or Ministral 3 (3B), so caching is treated as unavailable for them.
- Batch: 50% (Batch tab of the same page) — checked 2026-12-16. Stacking with caching is not documented, so it is not assumed.

## DeepSeek
- deepseek-v4-pro (peak rates): input $1.32 / output $3.96 / cache hit $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16
- deepseek-flash (peak rates): input $0.30 / output $1.20 / cache hit $0.006 per 1M tokens — same URL — checked 2026-12-16
- Peak rates are used as the conservative case. Off-peak is half.
- No batch rate is published, and no cache write fee. DeepSeek lists only two models, so there is no small tier.

## Groq
- GPT OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- GPT OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- Prompt caching: automatic, no extra fee, 50% off cached input (so $0.165 and $0.085 per 1M) — https://console.groq.com/docs/prompt-caching — checked 2026-12-16
- Batch: 50% off all tokens, and it does not stack with the caching discount — https://console.groq.com/docs/batch — checked 2026-12-16
- Not modelled: Groq's minimum cacheable prompt size and cache expiry. Cache hits are not guaranteed.
- Llama 3.1 8B is listed as "Contact Sales" with no public price, so it is excluded. Groq has two public models, so there is no small tier.