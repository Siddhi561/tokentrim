# Model Tiers

Tier 1 = frontier, 2 = strong, 3 = light. A model missing from a task has no usable evidence, so the engine never recommends it. Users can still pick it as their current model. Checked 2026-12-16.

## Method
- **exact:** a score on this exact model. **inferred:** a score on a sibling version, used only for flagship models. **judgment:** no benchmark, so reasoned and labelled.
- Where two views of a benchmark disagree, the lower tier is used.
- The score bands are my judgment, not published thresholds:
  - Code, Full tab: tier 1 is 95 or more, tier 2 is 90 or more, tier 3 below. Code, Full HARD view: tier 1 is 85 or more, tier 2 is 65 or more, tier 3 below.
  - Chat: tier 1 is 1,500 or more, tier 2 is 1,430 or more, tier 3 is 1,300 or more.
  - Agentic: tier 1 is 1,300 or more, tier 2 is 1,200 or more, tier 3 is 1,050 or more.
- Scores come from high reasoning settings. The engine prices tokens only, so extra thinking tokens are not modelled.

## Code: Scale SWE-Bench Pro V2
Source: https://labs.scale.com/leaderboard/swe_bench_pro_public_v2 (Full tab and Full HARD view)

| Model | Tier | Basis | Score | Note |
|---|---|---|---|---|
| Claude Sonnet 5.5 | 2 | exact | Full 95.79 ±1.30, HARD 70.59 | Full alone would be tier 1, so the lower view is used |
| Claude Haiku 5.5 | 3 | exact | Full 87.23 ±2.36, HARD 52.94 ±13.01 | wide error range on HARD |
| Claude Fable 5.2 | 1 | inferred | sibling Fable 5.1: HARD 92.2 | flagship only |
| GPT-6.3 Astra | 1 | inferred | sibling GPT 6 Astra: Full 96.90 ±1.10, HARD 90.2 | flagship only |

## Chat: Arena Text
Source: https://arena.ai/leaderboard/chat/text

| Model | Tier | Basis | Score | Snapshot |
|---|---|---|---|---|
| GPT-6.3 Astra | 1 | exact | 1,549 | 2026-12-15 |
| Gemini 4 Carbon | 1 | exact | 1,528 | 2026-12-15 |
| Gemini 4 Neon | 1 | exact | 1,511 | 2026-12-15 |
| Claude Fable 5.2 | 1 | exact | 1,507 | 2026-12-15 |
| Gemini 4 Hydrogen | 2 | exact | 1,495 | 2026-12-15 |
| Claude Sonnet 5.5 | 2 | exact | 1,469 ±6 | 2026-11-22 |
| DeepSeek V4 Pro | 2 | exact | 1,452 (an older snapshot showed 1,458) | 2026-12-15 |
| GPT OSS 120B (Groq) | 3 | exact | 1,352 | 2026-11-22 |
| GPT OSS 20B (Groq) | 3 | exact | 1,317 | older snapshot |

Arena lists the GPT OSS models under OpenAI. The pricing data keeps Groq as the provider because that is where the app prices them.

## Agentic: Arena Agent Arena Index
Source: https://arena.ai/leaderboard/agent

| Model | Tier | Basis | Score |
|---|---|---|---|
| Claude Fable 5.2 | 1 | exact | 1,433 |
| GPT-6.3 Astra | 1 | exact | 1,340 |
| Gemini 4 Neon | 1 | exact | 1,331 |
| Gemini 4 Carbon | 1 | exact | 1,310 |
| Claude Sonnet 5.5 | 2 | exact | 1,277 |
| Gemini 4 Hydrogen | 2 | exact | 1,267 |
| Claude Haiku 5.5 | 3 | exact | 1,092 |
| DeepSeek V4 Pro | 3 | exact | 1,072 |

## Classification: provider documentation, no benchmark
- Claude Haiku 5.5 is tier 1. Anthropic's pricing page describes it for classification, extraction and routing: https://platform.claude.com/docs/en/about-claude/pricing
- Claude Fable 5.2, Claude Sonnet 5.5, GPT-6.3 Astra, GPT-6.2 Sol, Gemini 4 Carbon and Gemini 4 Neon are tier 1 by **judgment**. They are larger siblings of models built for this work.

## Summarisation and RAG: judgment
- No summarisation or retrieval benchmark was used. Each model gets its chat tier as a proxy, and only if it has an exact chat score.

## Left out, and why
- **Mistral Large 4, Small 4 and Ministral 3 (3B):** no exact overall score. Large 4 only has an English-category score, which is not comparable.
- **DeepSeek Flash:** Arena lists it under versioned names, so the match would be inferred for a cheaper model.
- **GPT-6 Luna:** its only score is for a Low configuration. **GPT-6.2 Sol:** no exact scores, except the classification judgment above.
- **Small tiers:** DeepSeek and Groq publish only two public models each, so neither has a small model. Groq's smaller Llama model has no public price.

## Limits
- Scores are single snapshots at one effort setting, and dates differ between rows.
- DeepSeek is hosted in China, and some teams cannot send data there.
- Where a placement is a judgment call, the results page says so in the trade-off column.