# Unit economics

All figures are my assumptions, not Meterline data. I chose round numbers so each step can be checked.

## What a converted customer is worth
- A qualified customer (report shows over $1,000 a month in savings) has **$10,000 a month** of LLM spend at list price.
- Meterline sells at 20% off list, so the customer pays **$8,000 a month** ($96,000 a year).
- Assume Meterline buys capacity at 30% off list ($7,000), so gross profit is **$1,000 a month, $12,000 a year** (12.5% margin).
- Assume a 12-month contract and an 18-month average life: lifetime gross profit about **$18,000**.

## Funnel (assumed)
Visitor to report 40%, report to email 20%, email to qualified (over $1,000 saved) 15%, qualified to call booked 30%, call to paying customer 20%.
Visitor to customer: 0.4 x 0.2 x 0.15 x 0.3 x 0.2 = **0.072%**.

## Customer acquisition cost by channel
No cash spend. Time is valued at $30 an hour.

| Channel | Hours a month | Cost | Visitors | Customers | CAC |
|---|---|---|---|---|---|
| Show HN | 15 | $450 | 900 | 0.65 | $694 |
| Community posts | 30 | $900 | 700 | 0.50 | $1,786 |
| Thread replies | 40 | $1,200 | 500 | 0.36 | $3,333 |
| Content and newsletters | 40 | $1,200 | 600 | 0.43 | $2,778 |
| Direct messages | 40 | $1,200 | 300 | 0.22 | $5,556 |
| **Total** | **165** | **$4,950** | **3,000** | **2.16** | **$2,292** |

Direct messages look worst, but they reach buyers who already pay, so their real conversion is probably higher than the average used here.

## When this is profitable
First-year gross profit is $12,000 per customer. To cover $4,950 of monthly effort I need **0.41 customers a month**. With 1,200 reports a month, report to paying customer must be at least 0.034%. If call to customer stays at 20%, then report to call booked must be at least **0.17%** (I assumed 0.9%). If report to call stays at 0.9%, then call to customer must be at least **3.8%** (I assumed 20%). There is a large margin, so the weak point is the early funnel, not the sales step.

## What would have to be true for $1M ARR in 18 months
- At $96,000 billed per customer, $1M needs **11 customers**.
- At only $3,000 a month of list spend, billings are $28,800 each and I would need **35**.
- Per completed report, the chain of 20% x 15% x 30% x 20% gives 0.18% customers, so 11 customers need about **6,100 completed reports**, or roughly 340 a month.
- The unproven assumptions, in order of risk: (1) at least 15% of reports show over $1,000 a month in savings; (2) a team trusts a free calculator enough to book a call; (3) Meterline can really buy capacity 30% below list; (4) moving a team's traffic to the gateway takes under a month.
- I would test assumption (1) first, with the first 300 reports, because everything else depends on it.