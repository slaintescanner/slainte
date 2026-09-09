import type { Concern } from "./types";
import type { CosmeticScoreResult } from "./cosmeticScore";

export interface CosmeticSummaryRow {
  concern: Concern | "unrated";
  label: string;
  count: number;
}

export interface CosmeticSummary {
  total: number;
  rows: CosmeticSummaryRow[];
  /** One plain-language line explaining what shaped the score. */
  headline: string;
}

/**
 * Turns an already-computed cosmetic score into a "what's inside" summary of
 * the label: how many ingredients sit at each risk level, plus one sentence.
 * No new scoring rules and no new data.
 */
export function summariseCosmetic(result: CosmeticScoreResult): CosmeticSummary {
  const { counts, unratedCount, ingredients } = result;

  const rows: CosmeticSummaryRow[] = ([
    { concern: "high", label: "High risk", count: counts.high },
    { concern: "moderate", label: "Worth watching", count: counts.moderate },
    { concern: "low", label: "Low risk", count: counts.low },
    { concern: "none", label: "No risk", count: counts.none },
    { concern: "unrated", label: "Not rated yet", count: unratedCount },
  ] satisfies CosmeticSummaryRow[]).filter((row) => row.count > 0);

  const worst = ingredients.find((entry) => entry.known && entry.concern === "high");
  const headline = worst
    ? counts.high > 1
      ? `${counts.high} ingredients on this label carry a high-risk flag, starting with ${worst.displayName}. That is what holds the score down.`
      : `${worst.displayName} carries a high-risk flag, and that alone keeps this product out of the good range.`
    : counts.moderate > 0
      ? `Nothing here is high risk, but ${counts.moderate} ingredient${counts.moderate > 1 ? "s are" : " is"} worth watching.`
      : "Nothing on this label carries an attention flag.";

  return { total: ingredients.length, rows, headline };
}
