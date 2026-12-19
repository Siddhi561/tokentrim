# Tests

Run everything with `npm test`. Run one file with `npx vitest run <path>`.
CI runs lint, type-check and all tests on every push to main.

## Cost engine (src/lib/engine)
| File | What it covers |
|---|---|
| baseline.test.ts | Prices input and output tokens separately. Throws on an unknown model. |
| downgrade.test.ts | Finds the cheapest allowed model and the saving. Offers only tier 1 models when the user must stay frontier. Returns nothing when already on the cheapest model. |
| caching.test.ts | Caching saving uses the read and write prices of the model passed in. A model the user is leaving gives a different saving. Writes are billed as normal input when no write fee exists. No saving when nothing is repeated. |
| batch.test.ts | Discounts the cost left after caching where batch and caching stack. Leaves the cached part out where stacking is not confirmed. No saving when nothing can wait. Throws on an unknown model. |
| routing.test.ts | Routes the easy share to the cheapest model in the strongest non-frontier tier. Never picks a model with no placement for the task. Returns nothing when no cheaper model exists. |
| analyze.test.ts | **Proves levers are not double-counted:** caching is priced on the model the user moves to, and for every model, quality need and task, the lever savings add up exactly to the total saving. Downgrade and routing are never used together. Routing applies when no downgrade exists. No model change when already cheapest. |

## LLM output validation (src/lib/intake)
| File | What it covers |
|---|---|
| parse.test.ts | Accepts valid output and keeps inferred markers. Fills missing values with safe defaults and marks them inferred. Always flags quality, prefix and batch. Treats unknown model ids as missing. Accepts JSON in a code fence. Rejects non-JSON, a share outside 0 to 1, and an empty list. |

## Input, storage and abuse protection
| File | What it covers |
|---|---|
| src/lib/workload/schema.test.ts | Accepts a valid line. Rejects an unknown model id. Rejects a share outside 0 to 1. |
| src/lib/workload/storage.test.ts | Saves and reloads lines. Returns nothing on invalid JSON. Returns nothing when a saved model no longer exists. |
| src/lib/guard.test.ts | Blocks an IP after its limit. Stops everyone at the daily cap. Resets on a new day. |