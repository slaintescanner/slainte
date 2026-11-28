import type { Product } from "@/services/products/types";

// Limited trial for the eleven packs approved by the owner, not all sweets.
const REVIEWED_PACKS = new Set([
  "5901986036562", "5010775205024", "5000159532761", "8445292432764",
  "8000500469507", "5025820009304", "8000500237601", "5000159567022",
  "7622202315732", "8445291764217", "5010478645172",
]);

/** Density-based ceiling for the reviewed group, preserving existing palm-free lifts. */
export function reviewedFestiveCeiling(product: Product, existingCeiling: number): number {
  if (!REVIEWED_PACKS.has(product.barcode) || existingCeiling > 24) return existingCeiling;
  const { sugars100g: sugar, saturatedFat100g: saturatedFat, energyKcal100g: calories } = product.nutriments;
  if (sugar === undefined || saturatedFat === undefined || calories === undefined ||
      ![sugar, saturatedFat, calories].every(Number.isFinite)) return existingCeiling;
  const deduction = Math.round(
    Math.max(0, sugar - 49) / 6 +
    Math.max(0, saturatedFat - 14) / 5 +
    Math.max(0, calories - 500) / 100,
  );
  return Math.min(existingCeiling, Math.max(18, 24 - deduction));
}