## Day 1 — 2026-12-15
**Hours worked:** 2
**Shipped today:** repo, Next.js scaffold, Vitest, CI workflow
**Learned:** 1. Next.js generates route types like LayoutProps locally during dev and build, so CI fails typecheck unless it runs next typegen first.2. Peer dependency versions must match (Vitest needs @types/node 22+), and Next.js route types exist only after typegen, so a clean CI run catches problems that local runs hide.
**Stuck on:** CI failed on typecheck (missing generated route types), fixed with next typegen
**Tomorrow:** pricing data, cost engine