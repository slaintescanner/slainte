import type { Product } from "@/services/products/types";
import { isPetFood } from "@/services/products/petFood";
import { isIrishProduct } from "@/services/products/irish";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import {
  calculateCosmeticScore,
  isCosmeticProduct,
  isHouseholdProduct,
} from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isMedicineProduct } from "@/services/score/medicine";
import { summaryFor } from "@/services/score/productSummary";
import { bandFor } from "@/services/score/thresholds";
import {
  cosmeticOneLiner,
  cosmeticTypeLine,
  supplementOneLiner,
} from "@/services/score/oneLiner";

/** The same scorer order used by the product page, without changing any scores. */
export function productScore(product: Product) {
  if (isMedicineProduct(product)) return null;

  const cosmetic = isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
  if (cosmetic) {
    return {
      score: cosmetic.score,
      band: cosmetic.band,
      summary:
        (cosmeticTypeLine(cosmetic, product) ??
          cosmeticOneLiner(
            cosmetic,
            isHouseholdProduct(product),
            bandFor(cosmetic.score).verdict,
          )) ||
        null,
    };
  }

  if (isSupplementProduct(product)) {
    const supplement = calculateSupplementScore(product);
    return supplement
      ? {
          score: supplement.score,
          band: supplement.band,
          summary: supplementOneLiner(supplement, product) || null,
        }
      : null;
  }

  if (!meetsFoodMinimumData(product)) return null;
  const food = calculateFoodScore(product);
  return { score: food.score, band: food.band, summary: summaryFor(product, food) };
}

export function toProductJson(product: Product) {
  const score = productScore(product);
  return {
    barcode: product.barcode,
    name: product.name,
    brand: product.brand ?? null,
    category: product.category ?? null,
    ingredients: product.ingredientsText ?? null,
    nutritionPer100g: {
      energyKcal: product.nutriments.energyKcal100g ?? null,
      fat: product.nutriments.fat100g ?? null,
      saturatedFat: product.nutriments.saturatedFat100g ?? null,
      carbohydrates: product.nutriments.carbohydrates100g ?? null,
      sugars: product.nutriments.sugars100g ?? null,
      fibre: product.nutriments.fibre100g ?? null,
      protein: product.nutriments.protein100g ?? null,
      salt: product.nutriments.salt100g ?? null,
    },
    score: score?.score ?? null,
    band: score?.band ?? null,
    summary: score?.summary ?? null,
    irish: isIrishProduct(product),
    dataWarnings: product.dataWarnings ?? [],
  };
}

export function isExcludedProduct(product: Product): boolean {
  return isPetFood(product);
}
