import type { NutrientPanel } from "./nutrientPanel";
import type { ScoreHighlight } from "@/components/nura/score-hero";

/**
 * Up to three short highlights for the score hero. Presentation only: every
 * line is an existing nutrient row verdict, so nothing new is claimed here.
 */
export function scoreHighlights(panel: NutrientPanel): ScoreHighlight[] {
  return panel.positives.slice(0, 3).map((row) => ({
    label: row.verdict,
    concern: row.concern === "none" ? "good" : "neutral",
  }));
}

/** Factual explanation lines the scoring engine already produced. */
export function whyThisScore(reasons: string[]): string[] {
  return reasons.slice(0, 4);
}
