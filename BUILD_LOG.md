## Day 1 — 2026-12-15
**Hours worked:** 2
**Shipped today:** repo, Next.js scaffold, Vitest, CI workflow
**Learned:** 1. Next.js generates route types like LayoutProps locally during dev and build, so CI fails typecheck unless it runs next typegen first.2. Peer dependency versions must match (Vitest needs @types/node 22+), and Next.js route types exist only after typegen, so a clean CI run catches problems that local runs hide.
**Stuck on:** CI failed on typecheck (missing generated route types), fixed with next typegen
**Tomorrow:** pricing data, cost engine

## Day 2 — 2026-12-16
**Hours worked:** [YOUR REAL HOURS]  
**Shipped today:** typed model prices with official source links for six providers, and the cost engine: baseline, quality tiers with the downgrade lever, prompt caching, batch pricing, routing, and a combine step that applies the levers in a fixed order. 21 passing tests, including one proving lever savings add up exactly to the total saving for every model, quality need and task.  
**Learned:** Lever order decides whether savings are real: caching on Fable 5.2 would show $682 of savings, but on Sonnet 5.5, the model the user moves to, it is $166. Providers also differ on caching and batch rules, so I store "not offered" as null instead of guessing.  
**Stuck on:** Price sources disagreed: search results still showed old Groq prices, and one PDF listed Mistral cache prices that are not on the official page, so I used only numbers found on official pages. Messages to people who pay for LLM APIs got no replies.  
**Tomorrow:** replace provisional model tiers with placements backed by public leaderboards, and build the workload form.

## Day 3 — 2026-12-17
**Hours worked:** [YOUR REAL HOURS]  
**Shipped today:** model tiers backed by Scale SWE-Bench Pro V2, Arena Text and Arena Agent, leaving out models with no exact evidence; routing that only targets the strongest non-frontier tier; workload schema and validated local storage; a multi-line form that survives a reload.  
**Learned:** The same leaderboard page shows two scores for one model depending on the view (Full or Full HARD), so every placement records the view and date. The lower view decides the tier.  
**Stuck on:** CI failed because a changed file was never committed, so it ran older code than my machine. Six tests broke when new tiers changed which model was cheapest, and I recalculated each by hand before updating them. Nearly everyone in my network uses free tiers, so I have no paying customers to interview yet.  
**Tomorrow:** build the plain-English intake with validation and a fallback, then the results page.

## Day 4 — 2026-12-18
**Hours worked:** [YOUR REAL HOURS]  
**Shipped today:** plain-English intake through the Gemini free tier with a three-step output check (JSON, shape and ranges, then the form's own schema), per-IP rate limit, global daily cap, a manual-form fallback, and a review gate that locks Calculate until the user confirms guessed values; the results page with headline numbers, lever chart, top model options per line and honest low-savings and high-savings messages. 41 passing tests.  
**Learned:** A "thinking" model spent 3,840 of 4,000 output tokens on hidden reasoning, which cut the JSON off, so I switched to a light model with no thinking. The AI did not flag its own guesses (it set quality to frontier without saying so), so the code now flags quality, repeated prefix and batch share every time.  
**Stuck on:** The AI helper failed silently for hours. A stale dev server, then a speech model id (`-tts`), then a 20-second timeout, then 503 overload errors. I found the speech model by calling the API directly outside the app. My own rate limit blocked me during testing, which confirmed it works.  
**Tomorrow:** lead capture with Supabase, a public report page with the email stripped, the share image, deployment.