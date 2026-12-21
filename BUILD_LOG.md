## Day 1 — 2026-12-15
**Hours worked:** 2  
**Shipped today:** repo, Next.js scaffold, Vitest, CI workflow  
**Learned:** Next.js generates route types like LayoutProps only during dev and build, so a clean CI run fails type-check unless it runs next typegen first, and Vitest 5 needs @types/node 22 or newer.  
**Stuck on:** CI failed on type-check because the generated route types were missing; fixed with next typegen, and CI is now green.  
**Tomorrow:** pricing data and the cost engine.

## Day 2 — 2026-12-16
**Hours worked:** 4
**Shipped today:** typed model prices with official source links for six providers, and the cost engine: baseline, quality tiers with the downgrade lever, prompt caching, batch pricing, routing, and a combine step that applies the levers in a fixed order. 21 passing tests, including one proving lever savings add up exactly to the total saving for every model, quality need and task.  
**Learned:** Lever order decides whether savings are real: caching on Fable 5.2 would show $682 of savings, but on Sonnet 5.5, the model the user moves to, it is $166. Providers also differ on caching and batch rules, so I store "not offered" as null instead of guessing.  
**Stuck on:** Price sources disagreed: search results still showed old Groq prices, and one PDF listed Mistral cache prices that are not on the official page, so I used only numbers found on official pages. Messages to people who pay for LLM APIs got no replies.  
**Tomorrow:** replace provisional model tiers with placements backed by public leaderboards, and build the workload form.

## Day 3 — 2026-12-17
**Hours worked:** 4
**Shipped today:** model tiers backed by Scale SWE-Bench Pro V2, Arena Text and Arena Agent, leaving out models with no exact evidence; routing that only targets the strongest non-frontier tier; workload schema and validated local storage; a multi-line form that survives a reload.  
**Learned:** The same leaderboard page shows two scores for one model depending on the view (Full or Full HARD), so every placement records the view and date. The lower view decides the tier.  
**Stuck on:** CI failed because a changed file was never committed, so it ran older code than my machine. Six tests broke when new tiers changed which model was cheapest, and I recalculated each by hand before updating them. Nearly everyone in my network uses free tiers, so I have no paying customers to interview yet.  
**Tomorrow:** build the plain-English intake with validation and a fallback, then the results page.

## Day 4 — 2026-12-18
**Hours worked:** 4 
**Shipped today:** plain-English intake through the Gemini free tier, with a three-step output check (valid JSON, expected shape and ranges, then the form's own schema), a per-IP rate limit, a global daily cap, a manual-form fallback, and a review gate that keeps Calculate locked until the user confirms guessed values; a results page with headline numbers, a lever chart, a top model options table per line, and honest messages for large and small savings; first drafts of ARCHITECTURE, GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY and TESTS. 41 passing tests. Note: I did this work on the 18th but committed it in one batch on the 19th, so git shows no commits for this day.  
**Learned:** A "thinking" model spent 3,840 of 4,000 output tokens on hidden reasoning, which cut the JSON off, so I switched to a light model with no thinking. The AI did not flag its own guesses (it set quality to frontier without saying so), so the code now always flags quality, repeated prefix and batch share. The same sentence also gave two different readings of "nightly job tags 200k tickets", so volume is flagged as ambiguous.  
**Stuck on:** The AI helper failed silently for hours: a stale dev server, then a model id ending in `-tts` (a speech model, found by calling the API directly), then a 20-second timeout, then 503 overload errors. My own rate limit also blocked me while testing, which confirmed it works. Still no replies from people who pay for an LLM API.  
**Tomorrow:** save reports and leads in a database, a public report page that hides the email, the confirmation email, and the share preview image.


## Day 5 — 2026-12-19
**Hours worked:** 4
**Shipped today:** Supabase tables for reports and leads with row security on, so the browser cannot read emails; a save-report form (email required, company, role and spend band optional) whose server recalculates the numbers instead of trusting the browser; a public report page that reads only the reports table, so email and company never reach it; a confirmation email through Gmail SMTP, kept separate from saving so a failed email never loses a report; a share preview image and link card that show the savings figure. 51 passing tests.  
**Learned:** Supabase stopped granting new tables to the API automatically, so a table can exist and still fail with "permission denied" until I grant access to the server role only. A bad email must be refused by the server, not just the browser, so the server checks it again.  
**Stuck on:** Saving failed with "permission denied for table" (error 42501) after I created the tables; I checked the key type first, then found the missing grant. The email then failed with a Gmail "Invalid login" error until I used a fresh app password. Still no replies from paying LLM API users.  
**Tomorrow:** deploy to Vercel, run Lighthouse and fix scores, then the README, RETRO, screenshots and demo video.

## Day 6 — 2026-12-20
**Hours worked:** 4 
**Shipped today:** finished the required documents (README with quick start and decisions, RETRO, PRICING_SOURCES with official URLs and dates for all six providers, TESTS with 51 tests in 14 files, CUSTOMER_CONVERSATIONS); deployed to Vercel.  
**Learned:** Environment variables only reach a deployment when it is built, so adding them afterwards does nothing until I redeploy.  
**Stuck on:** The live site showed "not configured" errors for the AI, the rate limiter and email until I added the missing Vercel variables and redeployed. The emailed report link also pointed at the wrong address until I corrected SITE_URL. I still have no conversations with people who pay for an LLM API: everyone I asked uses free tiers.  
**Tomorrow:** run Lighthouse, add screenshots and the demo video, final checks and submit.

## Day 7 — 2026-12-21
**Hours worked:** 4  
**Shipped today:** ran Lighthouse on the live site (Performance 99, Accessibility 100, Best Practices 100, SEO 100), added screenshots and a demo video to the README, ran the final checks and submitted.  
**Learned:** Chrome's local Performance panel and Lighthouse measure different things, so only the Lighthouse category scores count against the brief.  
**Stuck on:** Nothing blocking.  
**Tomorrow:** nothing, the assignment is submitted.