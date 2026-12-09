import type { Product } from "@/services/products/types";

/**
 * Owner-reviewed trial for Aldi festive packs that all sat on the 24 Bad
 * ceiling. Tiers inside the Bad band separate them by what the label shows:
 * palm-fat selection boxes 10 to 12, very sugary chocolate 16 to 18 and
 * butter pastry with real fruit 20 to 22. Scoped by barcode so other sweets
 * keep their existing ceilings.
 */
const REVIEWED_PACKS = new Set(["85035935", "4069366123866", "4088600040219"]);

/**
 * Owner-reviewed mass-market holiday tubs (palm or vegetable fat, glucose
 * syrup, 55 g+ sugar): fixed scores in the deep Bad tier so they sit well
 * below Irish craft chocolate. Celebrations and Heroes 12, Quality Street
 * and Roses 11.
 */
export const HOLIDAY_TUB_SCORES: Record<string, number> = {
  "5000159570701": 12, // Celebrations tub 500 g
  "5000159542753": 12, // Celebrations gift box
  "5000159542777": 12, // Celebrations carton 185 g
  "5000159418843": 12, // Celebrations
  "5000159562034": 12, // Celebrations
  "5000159553308": 12, // Celebrations
  "5000159524322": 12, // Celebrations sharing pouch
  "7622210954695": 12, // Cadbury Heroes tub
  "50251100": 11, // Quality Street
  "7622201734862": 11, // Cadbury Roses
};

export const FESTIVE_BAD_TIERS = {
  palmSelection: { min: 10, max: 12 },
  sugaryChocolate: { min: 16, max: 18, sugarFrom: 45 },
  butterPastry: { min: 20, max: 22 },
} as const;

const PALM = /\bpalm\b/i;
const BUTTER_PASTRY = /\bwheat\s*flour\b[\s\S]*\bbutter\b|\bbutter\b[\s\S]*\bwheat\s*flour\b/i;
const FRUIT = /\b(?:sultanas?|raisins?|currants?|cranberries|apple)\b/i;

const clamp = (value: number, range: { min: number; max: number }) =>
  Math.min(range.max, Math.max(range.min, Math.round(value)));

export function festiveBadTierCeiling(product: Product, existingCeiling: number): number | null {
  const tub = HOLIDAY_TUB_SCORES[product.barcode];
  if (tub !== undefined && existingCeiling <= 24) return tub;
  if (!REVIEWED_PACKS.has(product.barcode) || existingCeiling > 24) return null;
  const text = product.ingredientsText ?? "";
  const { sugars100g: sugar, saturatedFat100g: saturatedFat } = product.nutriments;
  if (sugar === undefined || saturatedFat === undefined ||
      ![sugar, saturatedFat].every(Number.isFinite)) return null;

  if (/\bpies?\b/i.test(product.name) && BUTTER_PASTRY.test(text) && FRUIT.test(text)) {
    return clamp(22 - Math.max(0, saturatedFat - 6) / 2, FESTIVE_BAD_TIERS.butterPastry);
  }
  if (PALM.test(text)) {
    return clamp(12 - Math.max(0, sugar - 45) / 2, FESTIVE_BAD_TIERS.palmSelection);
  }
  if (sugar >= FESTIVE_BAD_TIERS.sugaryChocolate.sugarFrom) {
    return clamp(18 - (sugar - 45) / 3, FESTIVE_BAD_TIERS.sugaryChocolate);
  }
  return null;
}

/**
 * Owner-reviewed sauces whose sugar content earns a fixed score below the
 * general condiment cap. Barcode-scoped so other sauces keep their scores.
 */
export const REVIEWED_SAUCE_SCORES: Record<string, number> = {
  "5000157140869": 21, // Heinz Tomato Ketchup (22.8 g sugar per 100 g)
};
