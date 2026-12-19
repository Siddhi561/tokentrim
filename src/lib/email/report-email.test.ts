import { describe, it, expect } from "vitest";
import { buildReportEmail } from "./report-email";

const link = "https://example.com/r/a1b2c3d4e5f6";

describe("buildReportEmail", () => {
  it("includes the report link and the annual figure", () => {
    const mail = buildReportEmail(link, 2000, 24000);
    expect(mail.text).toContain(link);
    expect(mail.html).toContain(link);
    expect(mail.subject).toContain("$24,000");
  });

  it("says so honestly when the saving is small", () => {
    const mail = buildReportEmail(link, 20, 240);
    expect(mail.text).toContain("already looks efficient");
    expect(mail.subject).not.toContain("$");
  });

  it("always says the numbers are not a quote", () => {
    expect(buildReportEmail(link, 2000, 24000).text).toContain("not a quote");
  });
});