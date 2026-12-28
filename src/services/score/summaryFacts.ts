import type { Product } from "@/services/products/types";
import type { SláinteScoreResult } from "./types";
import { bandFor } from "./thresholds";

/** Bump when the writer's instructions change enough that saved lines should be rewritten. */
export const SUMMARY_VERSION = "v1";

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const round = (v: number | undefined) => (num(v) ? Math.round(v * 10) / 10 : null);

/**
 * Everything the summary writer is told about a product. Label and score
 * facts only, so the sentence can never mention something the pack does not.
 */
export function summaryFacts(product: Product, score: SláinteScoreResult) {
  const n = product.nutriments;
  const label = (product.ingredientsText ?? "").replace(/\s+/g, " ").trim();
  const withoutClaims = label
    .toLowerCase()
    .replace(/\b(?:no|without|free from)\s+palm(?:\s+(?:oil|fat))?|\bpalm(?:\s+(?:oil|fat))?[- ]free\b/g, "");
  return {
    name: product.name,
    category: product.category ?? null,
    ingredients: label.slice(0, 1500),
    verdict: bandFor(score.score).verdict,
    reasons: score.reasons.slice(0, 6),
    additives: score.additives.map((a) => a.ingredient).slice(0, 12),
    additiveCount: score.additives.length,
    artificialSweeteners: score.sweetenerCount,
    palmFat: /\bpalm(?:\s+kernel)?\s+(?:oil|fat)\b/.test(withoutClaims),
    per100: {
      kcal: round(n.energyKcal100g),
      fat: round(n.fat100g),
      saturatedFat: round(n.saturatedFat100g),
      sugars: round(n.sugars100g),
      fibre: round(n.fibre100g),
      protein: round(n.protein100g),
      salt: round(n.salt100g),
    },
  };
}

/** A short fingerprint of those facts: a saved line is shown only while it still matches the label. */
export function summaryKey(product: Product, score: SláinteScoreResult): string {
  const text = JSON.stringify(summaryFacts(product, score));
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `${SUMMARY_VERSION}:${(hash >>> 0).toString(36)}`;
}

/** Cleans a written line for display; null when it is not a usable single sentence or two. */
export function tidySummary(raw: string): string | null {
  const text = raw
    .replace(/[\u2013\u2014]/g, ",")
    .replace(/^["'\u201c\u2018\s]+|["'\u201d\u2019\s]+$/g, "")
    .replace(/\s+,/g, ",")
    .replace(/(\d)(g|mg|ml|kcal)\b/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 20 || text.length > 260) return null;
  return /[.!?]$/.test(text) ? text : `${text}.`;
}
