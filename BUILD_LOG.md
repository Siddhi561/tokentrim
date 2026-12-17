## Day 1 — 2026-12-15
**Hours worked:** 2
**Shipped today:** repo, Next.js scaffold, Vitest, CI workflow
**Learned:** 1. Next.js generates route types like LayoutProps locally during dev and build, so CI fails typecheck unless it runs next typegen first.2. Peer dependency versions must match (Vitest needs @types/node 22+), and Next.js route types exist only after typegen, so a clean CI run catches problems that local runs hide.
**Stuck on:** CI failed on typecheck (missing generated route types), fixed with next typegen
**Tomorrow:** pricing data, cost engine

## Day 2 — 2026-12-16
**Hours worked:** [REAL HOURS]  
**Shipped today:** typed model prices with official source links for Anthropic, OpenAI and Google, then Mistral, DeepSeek and Groq; the full cost engine: baseline cost, quality tiers (provisional) with the downgrade lever, prompt caching, batch pricing, routing, and a combine step that applies the levers in a fixed order; 21 passing tests, including one that proves lever savings add up exactly to the total saving for every model, quality need and task.  
**Learned:** Lever order decides whether savings are real: caching on Fable 5.2 would have shown $682 of savings, but on Sonnet 5.5, the model the user actually moves to, it is $166, so caching must be priced after the model change. Providers also differ on caching and batch rules (Anthropic stacks batch with caching, Groq does not, DeepSeek has no batch rate), so I store "not offered" as null instead of a guess.  
**Stuck on:** Price sources disagreed: search results still showed old Groq prices and one PDF listed Mistral cache prices that are not on the official pricing page, so I used only numbers I could find on official pages. No replies yet to my customer outreach messages.  
**Tomorrow:** replace the provisional model tiers with sourced placements from public leaderboards, write MODEL_TIERS.md, build the workload form that survives a page reload, and follow up on interview requests.