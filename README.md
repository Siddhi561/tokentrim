# TokenTrim

TokenTrim is a free web app that shows a team how much it overspends on LLM API bills. You describe your workload in plain English or fill a form, and plain code works out what you pay today, then applies five savings steps in a fixed order: a cheaper model or routing, prompt caching, batch pricing and a flat 20% committed-use discount. It is built for engineers and founders who run LLM features in production, and for Meterline (a fictional company) as a lead-generation tool.

**Live app:** https://tokentrim-omega-weld.vercel.app/ 
**Demo video:** https://youtu.be/xqPg3-b_Vbo

## Screenshots

![Plain-English intake and workload form](docs/screenshots/form.png)
![Plain-English intake and workload form](docs/screenshots/form_tag.png)
![Results with lever chart and model options](docs/screenshots/result.png)
![Shareable report with link preview card](docs/screenshots/email.png)
![the lighhouse screen](docs/screenshots/lighthouse1.png)


## What it does

- Takes a workload (up to 10 lines) from plain English or a form. The form survives a page reload.
- AI is used in one place only: turning text into form fields. Every answer is checked three times, guessed values are highlighted, and Calculate stays locked until the user confirms them. If the AI fails, the manual form works.
- A deterministic cost engine prices 16 models from 6 providers (Anthropic, OpenAI, Google, Mistral, DeepSeek, Groq). Every price links to an official page in `PRICING_SOURCES.md`.
- The results page shows headline numbers, a chart of each lever, and the top model options per line. It says so honestly when savings are small.
- Reports can be saved by email, with a public link (email and company stripped) and a preview image that shows the savings figure.
- - Lighthouse on the live site (mobile): Performance 99, Accessibility 100, Best Practices 100.

## Quick start

Requirements: Node 22, a free Supabase project, a free Upstash Redis database, a Gemini API key (free tier) and a Gmail app password.

```bash
npm ci
cp .env.example .env.local   # then fill in the values below
npm run dev                  # http://localhost:3000
```

### Environment variables

| Name | Purpose |
|---|---|
| `GEMINI_API_KEY`, `GEMINI_MODEL` | AI intake. Use a **text** model, not an image or speech model |
| `GEMINI_TIMEOUT_MS` | Optional. Default 15000 |
| `GEMINI_THINKING_LEVEL` | Optional. Only for models that support it |
| `INTAKE_DAILY_CAP` | Global AI calls per day. Set below your provider's free limit |
| `INTAKE_IP_LIMIT` | AI calls per IP per 10 minutes. Default 5 |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate-limit counters |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Database. Server only, never exposed to the browser |
| `EMAIL_PROVIDER` | `gmail` (default) or `resend` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Gmail SMTP sender |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend sender (needs a verified domain) |
| `SITE_URL` | Public address, used in emails and preview images |

### Database setup

Run this in the Supabase SQL editor. The last two lines matter: Supabase no longer exposes new tables to the API automatically, so without them saving fails with "permission denied" (error 42501).

```sql
create table reports (
  id text primary key,
  created_at timestamptz not null default now(),
  lines jsonb not null,
  baseline numeric not null,
  optimised numeric not null,
  monthly_saving numeric not null,
  annual_saving numeric not null
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  wants_alert boolean not null default false
);

alter table reports enable row level security;
alter table leads enable row level security;

grant select, insert, update, delete on table public.reports to service_role;
grant select, insert, update, delete on table public.leads to service_role;
```

### Tests

```bash
npm test            # 51 tests in 14 files
npm run lint
npm run typecheck
```

CI runs all three on every push to `main`. See `TESTS.md`.

### Deploy

1. Import the repo into Vercel (free plan).
2. Add every variable above in Project Settings, Environment Variables.
3. Deploy, set `SITE_URL` to the live address, and redeploy.

## Decisions

1. **Next.js instead of Vite + Express.** Link previews and the share image need server-rendered pages, and crawlers do not run client JavaScript. The cost was learning a new framework.
2. **Free Gemini tier plus my own caps.** A free key cannot generate a bill, so cost is bounded by design. The trade-off is small, changing quotas and occasional overload, so every failure falls back to the manual form.
3. **Routing only to tier 2 when it exists.** A smaller saving I can defend beats a bigger one I cannot.
4. **No recommendation without evidence.** A model needs a leaderboard score or documentation to be suggested. Models without one (the Mistral models, DeepSeek Flash) can be selected as your current model but are never recommended.
5. **Gmail SMTP with a Resend adapter.** Resend only sends to the account owner without a verified domain, and I have none. Gmail is not on the brief's list, so this is a documented trade-off.

## Known limits

Tier placements rest on partial leaderboard coverage and my own score bands. Routing shares and the 90% cache-hit rate are assumptions. Prices are token-only and ignore hidden reasoning tokens. Price-drop alerts and call booking are saved as preferences but not yet sent. Details are in `ARCHITECTURE.md`.

## Documents

`ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`.