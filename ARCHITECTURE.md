# Architecture

## System diagram

````mermaid
flowchart TD
  U[Visitor] --> P[Next.js page: workload form]
  P -->|plain-English text| API[/api/intake route/]
  API --> G{Guard: input length, IP limit, daily cap}
  G -->|blocked| FB[Manual form fallback]
  G -->|allowed| LLM[Gemini free tier]
  LLM --> V[Validate: JSON, shape, ranges]
  V -->|invalid or failed| FB
  V -->|valid| R[Review screen: inferred values highlighted]
  FB --> R
  R -->|user confirms| E[Cost engine: pure functions]
  E --> RES[Results page]
  RES -->|save report| LEAD[Lead API]
  LEAD --> DB[(Postgres)]
  LEAD --> MAIL[Email provider]
  DB --> PUB[Public report page + share image]
````

## Data flow, from text to report
1. The visitor types a description (at most 1,500 characters) or fills the form by hand.
2. The server route checks length, then a per-IP limit (5 per 10 minutes) and a global daily cap, both stored in Upstash Redis. If the counter is down, the route fails closed and skips the AI.
3. Gemini returns JSON. The code checks it three times: valid JSON, expected shape and ranges, then the same schema the manual form uses. Any failure shows a clear message and the manual form.
4. Missing values get safe defaults (shares default to 0, so savings are never invented). Quality, repeated prefix and batch share are always highlighted for review, and the user must confirm before calculating.
5. The engine runs five steps in a fixed order: baseline cost, then a model change (downgrade or routing, never both, the larger saving wins), then caching on the model that remains, then batch on what is left, then Meterline's flat 20% last. Each saving is the cost before a step minus the cost after it, so the levers add up exactly to the total. A test checks this for every model, quality need and task.
6. A saved report gets a public URL showing models, volumes and savings. Email and company name are never in the public version.

## Why this stack
- **Next.js and TypeScript:** link previews and share images need server-rendered pages, and the API routes keep keys off the client.
- **Zod:** one schema validates the form, saved data and AI output.
- **Vitest:** the engine is pure functions, so tests need no mocks.
- **Upstash Redis:** simple counters for rate limits with a free plan.
- **Postgres:** reports and leads are relational and small.
- **Gemini free tier:** a free key cannot bill me. Trade-off: small, changing quotas and occasional overload, so everything falls back to the manual form.

## How LLM cost and latency stay bounded
- Input capped at 1,500 characters before any AI call.
- 5 requests per IP per 10 minutes, and a global daily cap set below Google's free limit.
- A free key cannot generate a bill. A paid key would need a hard spending limit set at the provider.
- 15-second timeout with one retry on a 503 inside the same deadline.
- Output limited to 4,000 tokens. A thinking model spent 3,840 of 4,000 tokens on hidden reasoning in testing, so I use a light model with no thinking and detect cut-off answers.
- The AI never does maths or recommendations.

## Assumptions and known limits
- 90% of repeated tokens are cache reads and 10% are writes.
- Easy-request shares for routing: classification 70%, chat and summarisation 40%, RAG 30%, code 15%, agentic 10%. These are my judgment, not measurements.
- Batch discount stacks with caching only where the provider's documentation says so (Anthropic). Elsewhere the cached part is left out of the batch discount.
- Prompts over 100,000 tokens (Haiku 5.5) or 272,000 (OpenAI) cost more and are not modelled. Provider minimum cacheable sizes are not modelled.
- Leaderboard scores use high reasoning settings, but the engine prices tokens only.
- DeepSeek prices are peak rates. Gemini 4 cache writes become paid on 12 January 2027.
- Months are 30 days.

## What I would change for 10,000 reports a day
- **LLM quota:** the free tier would be the first limit. Move to a paid key with a provider spending cap, or queue intake and cache answers for repeated descriptions.
- **Rate limiting:** move to the edge, keyed by IP and a fingerprint.
- **Share images:** generate once per report, store the file and serve it from a CDN so crawlers don't re-run image code.
- **Database:** connection pooling, an index on the public report id, and old reports archived.
- **Email:** send through a queue with retries, so a slow provider never blocks a response.
- **Engine:** pure and cheap, so it only needs the same horizontal scaling as the pages.
- **Observability:** error tracking, plus alerts on AI fallback rate and the daily cap.

## Saving, privacy and sharing
- The browser never talks to the database. `/api/report` checks the request, recalculates the savings from the workload (it never trusts numbers from the browser), then inserts one row into `reports` and one into `leads`.
- `reports` holds the workload and savings and is the only table the public page and share image read. `leads` holds email, company, role and flags, and no public code queries it.
- Row security is on for both tables with no policies, so browser keys read nothing. Only the server's secret key has been granted access (select, insert, update, delete).
- The report is saved first. The email is sent afterwards, and a failure is reported separately so it never loses a report.
- Public pages recalculate from the stored workload using current prices, so an old link can show a different number later. A fix would be to store a price version with each report.
- The share image is generated on the server (1,200 by 630) from the same text helper that writes the page title and link card.
- Price-drop alerts and call booking are stored as flags only. Nothing is sent yet.