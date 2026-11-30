import type { Product } from "@/services/products/types";

/**
 * Whole-food confectionery: chocolate or sweets built on at least 30% whole
 * nuts or seeds, with a short kitchen ingredient list, no additives, no
 * sweeteners, no palm and no refined white sugar or syrups. These skip the
 * dense-confectionery Bad cap and land in Good, spread by their own panel:
 * more nut and protein lifts them, more sugar, saturated fat and energy lowers them.
 */
const NUT_SEED = /\b(peanuts?|hazelnuts?|almonds?|cashews?|pecans?|walnuts?|pistachios?|macadamias?|brazil nuts?|pumpkin seeds?|sunflower seeds?|sesame seeds?)\b[^,(]*\((\d+(?:\.\d+)?)\s*%\)/gi;
const BANNED = /\b(sugar(?! coconut)|glucose|fructose|syrup|dextrose|maltodextrin|palm|emulsifier|lecithin|flavouring|flavoring|e\d{3}|milk powder|whey|vegetable fat|sweetener)\b/i;
const ALLOWED_SUGAR = /\b(coconut sugar|date sugar|dates?)\b/gi;

export const WHOLE_FOOD_TREAT = { minNutPercent: 30, maxIngredients: 6, min: 50, max: 59 } as const;

export function wholeNutPercent(text: string): number {
  let total = 0;
  for (const m of text.matchAll(NUT_SEED)) total += Number(m[2]);
  return total;
}

export function isWholeFoodTreat(product: Product): boolean {
  const text = product.ingredientsText ?? "";
  if (!text || (product.additives ?? []).length > 0) return false;
  const items = text.replace(/\.$/, "").split(",").map((s) => s.trim()).filter(Boolean);
  if (items.length > WHOLE_FOOD_TREAT.maxIngredients) return false;
  if (BANNED.test(text.replace(ALLOWED_SUGAR, ""))) return false;
  return wholeNutPercent(text) >= WHOLE_FOOD_TREAT.minNutPercent;
}

/** Good-band score from the declared panel; null when it does not qualify or data is missing. */
export function wholeFoodTreatScore(product: Product): number | null {
  if (!isWholeFoodTreat(product)) return null;
  const { sugars100g: s, saturatedFat100g: f, energyKcal100g: k, protein100g: p } = product.nutriments;
  if ([s, f, k, p].some((v) => v === undefined || !Number.isFinite(v))) return null;
  const nut = wholeNutPercent(product.ingredientsText ?? "");
  const raw = 71 + 0.25 * nut - 0.5 * s! - 0.1 * f! - 0.02 * k! + 0.3 * p!;
  return Math.min(WHOLE_FOOD_TREAT.max, Math.max(WHOLE_FOOD_TREAT.min, Math.round(raw)));
}
