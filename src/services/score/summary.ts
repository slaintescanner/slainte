import type { NutrientPanel } from "./nutrientPanel";

/**
 * Three or four short highlights for the score hero. Presentation only: every
 * line is an existing nutrient row verdict, so nothing new is claimed here.
 */
export function summaryPoints(panel: NutrientPanel): string[] {
  return panel.positives.slice(0, 4).map((row) => row.verdict);
}


/**
 * One factual line explaining the result, built from the reason lines the
 * scoring engine already produced.
 */
export function whyThisScore(reasons: string[]): string[] {
  return reasons.slice(0, 4);
}
