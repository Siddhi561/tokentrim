export type ReportEmail = { subject: string; text: string; html: string };

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

// Below this monthly saving we say the setup is already efficient.
const SMALL_SAVING = 50;

export function buildReportEmail(link: string, monthlySaving: number, annualSaving: number): ReportEmail {
  const low = monthlySaving < SMALL_SAVING;
  const headline = low
    ? "Your setup already looks efficient. We did not find savings worth a migration."
    : `Estimated savings: ${money(monthlySaving)} a month, ${money(annualSaving)} a year.`;
  const footer =
    "Estimates use published list prices and stated assumptions. They are not a quote.";

  return {
    subject: low ? "Your TokenTrim report" : `Your TokenTrim report: ${money(annualSaving)} a year`,
    text: [headline, "", `Your report: ${link}`, "", footer].join("\n"),
    html: [
      `<p>${headline}</p>`,
      `<p><a href="${link}">Open your report</a></p>`,
      `<p style="color:#555;font-size:12px">${footer}</p>`,
    ].join(""),
  };
}