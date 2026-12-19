const SMALL_SAVING = 50; // per month, same line as the results page

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export type ShareSummary = {
  low: boolean;
  big: string;
  small: string;
  title: string;
  description: string;
};

// One source of truth for the text on the preview image, the page title and the link card.
export function shareSummary(monthlySaving: number, annualSaving: number): ShareSummary {
  if (monthlySaving < SMALL_SAVING) {
    return {
      low: true,
      big: "Already efficient",
      small: "No savings worth a migration found",
      title: "TokenTrim report: already efficient",
      description: "This LLM setup already looks efficient. We do not invent savings.",
    };
  }
  return {
    low: false,
    big: usd.format(annualSaving),
    small: `a year  ·  ${usd.format(monthlySaving)} a month`,
    title: `Could save ${usd.format(annualSaving)} a year on LLM APIs`,
    description:
      "Estimated LLM API savings from a cheaper model, prompt caching, batch pricing and routing.",
  };
}