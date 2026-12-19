import { describe, it, expect } from "vitest";
import { checkGuard, memoryCounter } from "./guard";

const opts = { ipLimit: 2, ipWindowSeconds: 600, dailyCap: 3 };
const noon = new Date("2026-12-17T12:00:00Z");

describe("checkGuard", () => {
  it("blocks an IP after its limit", async () => {
    const counter = memoryCounter();
    expect((await checkGuard(counter, "1.1.1.1", opts, noon)).ok).toBe(true);
    expect((await checkGuard(counter, "1.1.1.1", opts, noon)).ok).toBe(true);
    expect(await checkGuard(counter, "1.1.1.1", opts, noon)).toEqual({ ok: false, reason: "ip_limit" });
  });

  it("stops everyone once the daily cap is reached", async () => {
    const counter = memoryCounter();
    for (const ip of ["a", "b", "c"]) {
      expect((await checkGuard(counter, ip, opts, noon)).ok).toBe(true);
    }
    expect(await checkGuard(counter, "d", opts, noon)).toEqual({ ok: false, reason: "daily_cap" });
  });

  it("resets the cap on a new day", async () => {
    const counter = memoryCounter();
    for (const ip of ["a", "b", "c"]) await checkGuard(counter, ip, opts, noon);
    const nextDay = new Date("2026-12-18T12:00:00Z");
    expect((await checkGuard(counter, "e", opts, nextDay)).ok).toBe(true);
  });
});