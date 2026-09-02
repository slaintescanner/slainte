/**
 * Data quality is about how complete the product record is. It is never a food
 * health judgement and must never be shown as the Sláinte Score.
 */

export type DataCompleteness = "complete" | "good" | "partial" | "limited" | "insufficient";

export interface QualityInput {
  barcodeValid: boolean;
  hasName: boolean;
  hasBrand: boolean;
  hasImage: boolean;
  hasIngredients: boolean;
  hasNutrition: boolean;
  hasAllergens: boolean;
  hasCategory: boolean;
  /** How recently the source record itself was updated, if known. */
  sourceLastUpdated?: string | null | undefined;
}

export interface QualityResult {
  score: number;
  completeness: DataCompleteness;
  /** Plain language notes about what is missing, for the interface. */
  missing: string[];
}

const WEIGHTS = {
  barcode: 10,
  name: 10,
  brand: 5,
  image: 5,
  ingredients: 20,
  nutrition: 25,
  allergens: 10,
  category: 5,
  freshness: 10,
};

function freshnessPoints(sourceLastUpdated?: string | null): number {
  if (!sourceLastUpdated) return 0;
  const then = new Date(sourceLastUpdated).getTime();
  if (!Number.isFinite(then)) return 0;
  const days = (Date.now() - then) / 86_400_000;
  if (days <= 365) return WEIGHTS.freshness;
  if (days <= 730) return Math.round(WEIGHTS.freshness / 2);
  return 2;
}

export function scoreDataQuality(input: QualityInput): QualityResult {
  let score = 0;
  if (input.barcodeValid) score += WEIGHTS.barcode;
  if (input.hasName) score += WEIGHTS.name;
  if (input.hasBrand) score += WEIGHTS.brand;
  if (input.hasImage) score += WEIGHTS.image;
  if (input.hasIngredients) score += WEIGHTS.ingredients;
  if (input.hasNutrition) score += WEIGHTS.nutrition;
  if (input.hasAllergens) score += WEIGHTS.allergens;
  if (input.hasCategory) score += WEIGHTS.category;
  score += freshnessPoints(input.sourceLastUpdated ?? null);
  score = Math.max(0, Math.min(100, score));

  const missing: string[] = [];
  if (!input.hasIngredients) missing.push("ingredient list");
  if (!input.hasNutrition) missing.push("nutrition panel");
  if (!input.hasAllergens) missing.push("allergen declaration");
  if (!input.hasCategory) missing.push("product category");
  if (!input.hasImage) missing.push("product photo");

  let completeness: DataCompleteness;
  if (!input.hasIngredients && !input.hasNutrition) completeness = "insufficient";
  else if (input.hasIngredients && input.hasNutrition && input.hasAllergens && input.hasCategory)
    completeness = score >= 90 ? "complete" : "good";
  else if (input.hasIngredients && input.hasNutrition) completeness = "good";
  else if (input.hasIngredients || input.hasNutrition) completeness = "partial";
  else completeness = "limited";

  return { score, completeness, missing };
}

export const COMPLETENESS_COPY: Record<DataCompleteness, string> = {
  complete: "Full product record on file",
  good: "Good product record on file",
  partial: "Part of this product record is missing",
  limited: "Limited product record on file",
  insufficient: "Not enough product data to analyse fully",
};
