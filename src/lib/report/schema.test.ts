import { describe, it, expect } from "vitest";
import { defaultLine } from "../workload/storage";
import { REPORT_ID, reportRequestSchema } from "./schema";

describe("reportRequestSchema", () => {
  it("accepts a valid request and lowercases the email", () => {
    const result = reportRequestSchema.safeParse({
      lines: [defaultLine()],
      email: "  Ada@Example.com ",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("ada@example.com");
  });

  it("rejects an invalid email", () => {
    expect(
      reportRequestSchema.safeParse({ lines: [defaultLine()], email: "not-an-email" }).success,
    ).toBe(false);
  });

  it("rejects a request with no workload lines", () => {
    expect(reportRequestSchema.safeParse({ lines: [], email: "a@b.co" }).success).toBe(false);
  });

  it("only accepts report ids of 12 lowercase hex characters", () => {
    expect(REPORT_ID.test("a1b2c3d4e5f6")).toBe(true);
    expect(REPORT_ID.test("../etc/passwd")).toBe(false);
  });
});