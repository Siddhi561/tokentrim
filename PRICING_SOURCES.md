# Pricing Sources

All prices are USD per 1M tokens, standard paid API rates, global routing.
Not included: Fast/Priority modes, regional premiums, tool or grounding fees.
The engine assumes prompts under the long-context limits (Haiku 5.5: 100K tokens, OpenAI: 272K tokens).

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — same URL — checked 2026-12-15
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100K) — same URL — checked 2026-12-15
- Prompt caching (5-minute write / read): Fable 5.2 $10 / $0.20, Sonnet 5.5 $2.50 / $0.10, Haiku 5.5 $0.125 / $0.01 — same URL — checked 2026-12-15
- Batch: 50% off input and output — same URL — checked 2026-12-15

## OpenAI
- GPT-6.3 Astra: input $8 / output $40 — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6.2 Sol: input $2 / output $10 — same URL — checked 2026-12-15
- GPT-6 Luna: input $0.10 / output $0.50 — same URL — checked 2026-12-15
- Prompt caching (30-minute write / read): Astra $10 / $0.40, Sol $2.50 / $0.10, Luna $0.125 / $0.01 — same URL — checked 2026-12-15
- Batch: 50% off standard — same URL — checked 2026-12-15
- Note: OpenAI has no 5-minute write option, so the engine uses the 30-minute price.

## Google Gemini
- Gemini 4 Carbon: input $4 / output $20 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 4 Neon: input $3 / output $15 — same URL — checked 2026-12-15
- Gemini 4 Hydrogen: input $1.50 / output $7.50 — same URL — checked 2026-12-15
- Caching: implicit only, read price Carbon $0.20 / Neon $0.15 / Hydrogen $0.075, no write fee today — same URL — checked 2026-12-15
- Batch: 50% off standard — same URL — checked 2026-12-15
- Note: from 2027-01-12, cache writes on Gemini 4 cost 1.25x the input rate.