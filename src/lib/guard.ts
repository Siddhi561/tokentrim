import { Redis } from "@upstash/redis";

export type Counter = { incr(key: string, ttlSeconds: number): Promise<number> };

// In-memory counter, used by tests.
export function memoryCounter(): Counter {
  const counts = new Map<string, number>();
  return {
    async incr(key) {
      const next = (counts.get(key) ?? 0) + 1;
      counts.set(key, next);
      return next;
    },
  };
}

// Real counter on Upstash Redis. Reads UPSTASH_REDIS_REST_URL and _TOKEN.
let redis: Redis | null = null;
export function getCounter(): Counter {
  redis ??= Redis.fromEnv();
  const client = redis;
  return {
    async incr(key, ttlSeconds) {
      const count = await client.incr(key);
      if (count === 1) await client.expire(key, ttlSeconds);
      return count;
    },
  };
}

export type GuardOptions = {
  ipLimit: number;
  ipWindowSeconds: number;
  dailyCap: number;
  scope?: string;
};
export type GuardResult = { ok: true } | { ok: false; reason: "ip_limit" | "daily_cap" };

// Per-IP limit first, then a global daily cap that protects the free LLM quota.
export async function checkGuard(
  counter: Counter,
  ip: string,
  opts: GuardOptions,
  now: Date = new Date(),
): Promise<GuardResult> {
  const window = Math.floor(now.getTime() / 1000 / opts.ipWindowSeconds);
    const scope = opts.scope ?? "intake";
  const ipCount = await counter.incr(`${scope}:ip:${ip}:${window}`, opts.ipWindowSeconds);
  if (ipCount > opts.ipLimit) return { ok: false, reason: "ip_limit" };

  const day = now.toISOString().slice(0, 10);
    const dayCount = await counter.incr(`${scope}:day:${day}`, 86_400);
  if (dayCount > opts.dailyCap) return { ok: false, reason: "daily_cap" };

  return { ok: true };
}