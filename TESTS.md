# Tests

51 tests in 14 files. Run everything with `npm test`. Run one file with `npx vitest run <path>`.
CI (`.github/workflows/ci.yml`) runs lint, type-check and all tests on every push to main.

## Cost engine (src/lib/engine)
| File | Tests | What it covers |
|---|---|---|
| baseline.test.ts | 2 | Prices input and output tokens separately. Throws on an unknown model. |
| downgrade.test.ts | 3 | Finds the cheapest allowed model and the saving. Offers only tier 1 models when the user must stay frontier. Returns nothing when already on the cheapest model. |
| caching.test.ts | 4 | Uses the read and write prices of the model passed in. A model the user is leaving gives a different saving. Writes are billed as normal input when no write fee exists. No saving when nothing is repeated. |
| batch.test.ts | 4 | Discounts the cost left after caching where stacking is confirmed. Leaves the cached part out where it is not. No saving when nothing can wait. Throws on an unknown model. |
| routing.test.ts | 3 | Sends the easy share to the cheapest model in the strongest non-frontier tier. Ignores models with no placement for the task. Returns nothing when no cheaper model exists. |
| **analyze.test.ts** | 5 | **Proves levers are not double-counted:** caching is priced on the model the user moves to, and for every model, quality need and task the lever savings add up exactly to the total saving. Downgrade and routing are never used together. Routing applies when no downgrade exists. No model change when already cheapest. |
| options.test.ts | 3 | Lists the user's model first, then at most three alternatives, cheapest first. Only frontier models when frontier is required. Says when a tier is a judgment call. |

## LLM output validation (src/lib/intake)
| File | Tests | What it covers |
|---|---|---|
| parse.test.ts | 8 | Accepts valid output and keeps inferred markers. Fills missing values with safe defaults and marks them inferred. Always flags quality, prefix and batch. Treats an unknown model id as missing. Accepts JSON in a code fence. Rejects non-JSON, a share outside 0 to 1, and an empty list. |

## Input, storage and abuse protection
| File | Tests | What it covers |
|---|---|---|
| src/lib/workload/schema.test.ts | 3 | Accepts a valid line. Rejects an unknown model id. Rejects a share outside 0 to 1. |
| src/lib/workload/storage.test.ts | 3 | Saves and reloads lines. Returns nothing on invalid JSON. Returns nothing when a saved model no longer exists. |
| src/lib/guard.test.ts | 3 | Blocks an IP after its limit. Stops everyone at the daily cap. Resets on a new day. |

## Reports, email and sharing
| File | Tests | What it covers |
|---|---|---|
| src/lib/report/schema.test.ts | 4 | Checks and lowercases the email. Rejects an invalid email. Rejects a request with no lines. Report ids must be 12 hex characters. |
| src/lib/email/report-email.test.ts | 3 | Includes the link and annual figure. Says honestly when savings are small. Always says "not a quote". |
| src/lib/report/summary.test.ts | 3 | Share-image text for normal savings, small savings and exactly $50 a month. |

## Checked by hand, not automated
The screens (review gate, results page, save form), the live Gemini call, and the Supabase and email calls need real services. The logic around them (parsing, validation, limits, text builders) is tested.