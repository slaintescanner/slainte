import type { Product } from "@/services/products/types";
import type { NutrientPanel } from "./nutrientPanel";
import type { ScoreHighlight } from "@/components/nura/score-hero";

const PALM_FREE_CLAIM = /\b(?:no|without|free\s+(?:from|of))\s+palm\s+(?:oil|fat)\b|\bpalm\s+(?:oil|fat)[\s-]+free\b|\bsans\s+(?:huile|graisse)\s+de\s+palme\b/i;
const PALM_INGREDIENT = /\bpalm(?:\s*kernel)?\s*(?:oil|fat)\b|\bvegetable\s+(?:oil|fat)s?\s*\([^)]*\bpalm\b|\bpalm\b(?=[^,;)]*\b(?:oil|fat)\b)|\bhuile\s+de\s+palme\b|\baceite\s+de\s+palma\b|\bolio\s+di\s+palma\b/i;

/** True only when the pack itself claims palm oil free and the label lists no palm. */
export function claimsPalmOilFree(product: Product): boolean {
  const ingredients = product.ingredientsText?.trim() ?? "";
  const labels = product.nutriments.labels ?? [];
  const claim = PALM_FREE_CLAIM.test(ingredients) || labels.some((label) => {
    const normal = label.toLowerCase().replace(/[_-]+/g, " ");
    return normal.includes("palm oil free") || normal.includes("palm fat free") || normal.includes("no palm oil");
  });
  return claim && !PALM_INGREDIENT.test(ingredients.replace(PALM_FREE_CLAIM, ""));
}

/** Palm oil status from the saved label, with no badge when the label is missing. */
export function palmOilHighlight(product: Product): ScoreHighlight | null {
  const ingredients = product.ingredientsText?.trim() ?? "";
  const labels = product.nutriments.labels ?? [];
  const explicitFree = PALM_FREE_CLAIM.test(ingredients) || labels.some((label) => {
    const normal = label.toLowerCase().replace(/[_-]+/g, " ");
    return normal.includes("palm oil free") || normal.includes("palm fat free");
  });
  const withoutFreeClaims = ingredients.replace(PALM_FREE_CLAIM, "");

  if (PALM_INGREDIENT.test(withoutFreeClaims)) {
    return { label: "Contains palm oil", concern: "warning" };
  }
  if (explicitFree || ingredients) {
    return { label: "Palm oil free", concern: "good" };
  }
  return null;
}

/** Palm oil status plus up to three existing nutrient highlights. Display only. */
export function scoreHighlights(panel: NutrientPanel, product: Product): ScoreHighlight[] {
  const nutrients = panel.positives.slice(0, 3).map((row) => ({
    label: row.verdict,
    concern: row.concern === "none" ? "good" as const : "neutral" as const,
  }));
  const palmOil = palmOilHighlight(product);
  return palmOil ? [palmOil, ...nutrients] : nutrients;
}

/** Factual explanation lines the scoring engine already produced. */
export function whyThisScore(reasons: string[]): string[] {
  return reasons.slice(0, 4);
}
