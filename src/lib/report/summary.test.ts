import { describe, it, expect } from "vitest";
import { shareSummary } from "./summary";

describe("shareSummary", () => {
  it("shows the annual and monthly savings when they are worth showing", () => {
    const s = shareSummary(2000, 24000);
    expect(s.low).toBe(false);
    expect(s.big).toBe("$24,000");
    expect(s.small).toContain("$2,000");
  });

  it("says so honestly when savings are small", () => {
    const s = shareSummary(20, 240);
    expect(s.low).toBe(true);
    expect(s.big).toBe("Already efficient");
    expect(s.title).not.toContain("$");
  });

  it("treats exactly 50 a month as worth showing", () => {
    expect(shareSummary(50, 600).low).toBe(false);
  });
});