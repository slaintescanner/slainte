import type { Product } from "@/services/products/types";
import { assessAdditives, containsSweetener, ingredientScore } from "./additives";
import { nutriScore2023, resolveFoodCategory } from "./nutriScore2023";
import type { Confidence, ConfidenceCheck, SláinteScoreResult, ScoreBand } from "./types";

export function scoreBand(score: number): ScoreBand {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Very good";
  if (score >= 60) return "Good";
  if (score >= 40) return "Consider";
  return "Poor";
}

function qualitySignals(product: Product, sweetened: boolean): number {
  let score = 60;
  switch (product.novaGroup) {
    case 1:
      score += 40;
      break;
    case 2:
      score += 25;
      break;
    case 3:
      score += 8;
      break;
    case 4:
      score -= 12;
      break;
    default:
      break;
  }

  const fibre = product.nutriments.fibre100g;
  if (fibre !== undefined && fibre >= 6) score += 10;

  const ingredientCount = product.ingredientsText
    ? product.ingredientsText.split(/,|;/).filter((part) => part.trim().length > 1).length
    : undefined;
  if (ingredientCount !== undefined) {
    if (ingredientCount <= 5) score += 10;
    else if (ingredientCount > 20) score -= 10;
  }

  if (sweetened) score -= 8;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function confidenceOf(checks: ConfidenceCheck[]): Confidence {
  const present = checks.filter((check) => check.present).length;
  if (present === checks.length) return "High";
  if (present >= checks.length - 1) return "Moderate";
  return "Low";
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function buildReasons(
  product: Product,
  nutritionScore: number,
  ingredients: number,
  quality: number,
  flagged: SláinteScoreResult["flaggedIngredients"],
): string[] {
  const reasons: string[] = [];
  const n = product.nutriments;

  if (nutritionScore >= 75) reasons.push("Strong nutritional profile for its category.");
  else if (nutritionScore >= 55) reasons.push("Middling nutritional profile for its category.");
  else reasons.push("Weak nutritional profile for its category.");

  if (n.sugars100g !== undefined && n.sugars100g >= 15) {
    reasons.push(`High in sugars at ${round2(n.sugars100g)}g per 100g.`);
  } else if (n.sugars100g !== undefined && n.sugars100g <= 5) {
    reasons.push(`Low in sugars at ${round2(n.sugars100g)}g per 100g.`);
  }

  if (n.salt100g !== undefined && n.salt100g >= 1.2) {
    reasons.push(`Salt is on the high side at ${round2(n.salt100g)}g per 100g.`);
  }

  if (n.fibre100g !== undefined && n.fibre100g >= 6) {
    reasons.push(`Good source of fibre at ${round2(n.fibre100g)}g per 100g.`);
  }

  const high = flagged.filter((item) => item.concern === "high");
  const moderate = flagged.filter((item) => item.concern === "moderate");
  if (high.length) {
    reasons.push(`Contains ${high.length} additive Sláinte classifies as high concern.`);
  } else if (moderate.length) {
    reasons.push(`Contains ${moderate.length} additive with a moderate level of concern.`);
  } else if (ingredients >= 95) {
    reasons.push("No additives of concern found in the listed ingredients.");
  }

  if (product.novaGroup === 4 && quality < 60) {
    reasons.push("Ingredient list shows signs of heavy processing, shown here as context.");
  }

  return reasons.slice(0, 4);
}

/** Deterministic Sláinte Food Score. No AI involved in the calculation. */
export function calculateFoodScore(product: Product): SláinteScoreResult {
  const category = resolveFoodCategory(product.category, product.nutriments.categoryTags);
  const nutrition = nutriScore2023(
    {
      energyKcal100g: product.nutriments.energyKcal100g,
      sugars100g: product.nutriments.sugars100g,
      saturatedFat100g: product.nutriments.saturatedFat100g,
      fat100g: product.nutriments.fat100g,
      salt100g: product.nutriments.salt100g,
      fibre100g: product.nutriments.fibre100g,
      protein100g: product.nutriments.protein100g,
      fruitVegetablePulsePercent: product.nutriments.fruitVegetablePulse100g,
    },
    category,
  );

  const flagged = assessAdditives(product.additives);
  const ingredients = ingredientScore(flagged);
  const sweetened = containsSweetener(product.additives);
  const quality = qualitySignals(product, sweetened);

  const score = Math.max(
    0,
    Math.min(100, Math.round(nutrition.normalizedScore * 0.7 + ingredients * 0.2 + quality * 0.1)),
  );

  const n = product.nutriments;
  const checks: ConfidenceCheck[] = [
    {
      label: "Nutrition data",
      present:
        n.energyKcal100g !== undefined &&
        n.sugars100g !== undefined &&
        n.saturatedFat100g !== undefined &&
        n.salt100g !== undefined,
    },
    { label: "Ingredients", present: Boolean(product.ingredientsText) },
    { label: "Category", present: Boolean(product.category) },
    { label: "Product source", present: Boolean(product.source) },
  ];

  return {
    score,
    band: scoreBand(score),
    confidence: confidenceOf(checks),
    confidenceChecks: checks,
    nutrition,
    ingredientScore: ingredients,
    qualityScore: quality,
    additives: flagged,
    flaggedIngredients: flagged.filter((item) => item.concern !== "none"),
    criticalFlag: flagged.some((item) => item.concern === "high"),
    reasons: buildReasons(product, nutrition.normalizedScore, ingredients, quality, flagged),
    organic: product.organic,
  };
}
