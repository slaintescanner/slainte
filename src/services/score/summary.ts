import type { NutrientPanel } from "./nutrientPanel";

/**
 * Three or four short highlights for the score hero. Presentation only: every
 * line is an existing nutrient row verdict, so nothing new is claimed here.
 */
export function summaryPoints(panel: NutrientPanel): string[] {
  const strengths = panel.positives.map((row) => row.verdict);
  const worst = panel.negatives.filter((row) => row.concern === "high").map((row) => row.verdict);
  return [...strengths.slice(0, 3), ...worst.slice(0, 1)];
}

/**
 * One factual line explaining the result, built from the reason lines the
 * scoring engine already produced.
 */
export function whyThisScore(reasons: string[]): string[] {
  return reasons.slice(0, 4);
}
