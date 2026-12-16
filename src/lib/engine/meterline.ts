// ASSUMPTION from the brief: a flat 20% off list price.
export const METERLINE_DISCOUNT = 0.2;

// Step 5: applied last, on whatever cost is left after all other steps.
export function meterlineSaving(costBefore: number): number {
  return Math.max(0, costBefore) * METERLINE_DISCOUNT;
}