import type { FoodCategory, NutritionScoreResult } from "./types";

/**
 * Updated (2023) Nutri-Score nutrient profiling model.
 * Thresholds follow the published technical specification for general foods,
 * beverages and fats/oils, with the cheese protein exception preserved.
 */

export interface NutritionInput {
  energyKcal100g?: number | undefined;
  sugars100g?: number | undefined;
  saturatedFat100g?: number | undefined;
  fat100g?: number | undefined;
  salt100g?: number | undefined;
  fibre100g?: number | undefined;
  protein100g?: number | undefined;
  fruitVegetablePulsePercent?: number | undefined;
  /** Drink contains non-nutritive sweeteners (Nutri-Score 2023 adds 4 points). */
  sweetened?: boolean | undefined;
}

/** Returns the index of the first threshold the value does not exceed. */
function points(value: number | undefined, thresholds: number[]): number {
  if (value === undefined) return 0;
  for (let i = 0; i < thresholds.length; i += 1) {
    if (value <= thresholds[i]!) return i;
  }
  return thresholds.length;
}

const ENERGY_KJ_GENERAL = [335, 670, 1005, 1340, 1675, 2010, 2345, 2680, 3015, 3350];
const ENERGY_KJ_BEVERAGE = [0, 30, 90, 150, 210, 240, 270, 300, 330, 360];
const SUGARS_GENERAL = [3.4, 6.8, 10, 14, 17, 20, 24, 27, 31, 34, 37, 41, 44, 48, 51];
const SUGARS_BEVERAGE = [0, 1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12, 13.5];
const SAT_FAT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SAT_FAT_RATIO_OIL = [10, 16, 22, 28, 34, 40, 46, 52, 58, 64];
/**
 * Official Nutri-Score salt points stop at 4 g per 100 g, which makes table
 * salt look the same as a salty sauce. Sláinte continues the scale beyond that
 * point so extreme salt keeps accumulating negative points, bounded at 34.
 */
const SALT = [
  0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.4, 3.6, 3.8, 4,
  // Sláinte continuation.
  5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 25, 30, 40,
];
const FIBRE = [3.0, 4.1, 5.2, 6.3, 7.4];
const PROTEIN_GENERAL = [2.4, 4.8, 7.2, 9.6, 12, 14, 17];
const PROTEIN_BEVERAGE = [1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0];

/** Piecewise linear mapping of a raw Nutri-Score to a 0-100 Sláinte nutrition score. */
function normalize(raw: number, anchors: Array<[number, number]>): number {
  const first = anchors[0]!;
  const last = anchors[anchors.length - 1]!;
  if (raw <= first[0]) return first[1];
  if (raw >= last[0]) return last[1];
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const [x0, y0] = anchors[i]!;
    const [x1, y1] = anchors[i + 1]!;
    if (raw <= x1) {
      const t = (raw - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[1];
}

const GENERAL_ANCHORS: Array<[number, number]> = [
  [-17, 100],
  [0, 90],
  [2, 75],
  [10, 60],
  [18, 40],
  [55, 0],
];

const BEVERAGE_ANCHORS: Array<[number, number]> = [
  [-18, 100],
  [2, 88],
  [6, 68],
  [9, 45],
  [50, 0],
];

function grade(raw: number, category: FoodCategory): NutritionScoreResult["grade"] {
  if (category === "beverage") {
    if (raw <= 2) return "B";
    if (raw <= 6) return "C";
    if (raw <= 9) return "D";
    return "E";
  }
  if (raw <= 0) return "A";
  if (raw <= 2) return "B";
  if (raw <= 10) return "C";
  if (raw <= 18) return "D";
  return "E";
}

export function nutriScore2023(
  input: NutritionInput,
  category: FoodCategory,
): NutritionScoreResult {
  const beverage = category === "beverage";
  const energyKj =
    input.energyKcal100g !== undefined ? input.energyKcal100g * 4.184 : undefined;

  const energyPoints = points(energyKj, beverage ? ENERGY_KJ_BEVERAGE : ENERGY_KJ_GENERAL);
  const sugarPoints = points(input.sugars100g, beverage ? SUGARS_BEVERAGE : SUGARS_GENERAL);

  let satFatPoints: number;
  if (category === "fat_oil" && input.fat100g && input.saturatedFat100g !== undefined) {
    const ratio = (input.saturatedFat100g / input.fat100g) * 100;
    satFatPoints = points(ratio, SAT_FAT_RATIO_OIL);
  } else {
    satFatPoints = points(input.saturatedFat100g, SAT_FAT);
  }

  const saltPoints = points(input.salt100g, SALT);

  const fibrePoints = points(input.fibre100g, FIBRE);
  const proteinPoints = points(
    input.protein100g,
    beverage ? PROTEIN_BEVERAGE : PROTEIN_GENERAL,
  );

  const fvp = input.fruitVegetablePulsePercent;
  let fvpPoints = 0;
  if (fvp !== undefined) {
    if (beverage) fvpPoints = fvp > 80 ? 6 : fvp > 60 ? 4 : fvp > 40 ? 2 : 0;
    else fvpPoints = fvp > 80 ? 5 : fvp > 60 ? 2 : fvp > 40 ? 1 : 0;
  }

  const sweetenerPoints = beverage && input.sweetened ? 4 : 0;
  const negative = energyPoints + sugarPoints + satFatPoints + saltPoints + sweetenerPoints;
  // Protein points are capped out of high negative products, except for cheese.
  const countProtein = negative < 11 || category === "cheese";
  const positive = fibrePoints + fvpPoints + (countProtein ? proteinPoints : 0);

  const raw = negative - positive;
  const normalized = Math.round(
    normalize(raw, beverage ? BEVERAGE_ANCHORS : GENERAL_ANCHORS),
  );

  return {
    rawScore: raw,
    normalizedScore: normalized,
    category,
    grade: grade(raw, category),
    components: {
      energy: energyPoints,
      sugars: sugarPoints,
      saturatedFat: satFatPoints,
      salt: saltPoints,
      fibre: fibrePoints,
      protein: proteinPoints,
      fruitVegetablePulse: fvpPoints,
    },
  };
}

/** Maps source category text and tags to a scoring category. */
export function resolveFoodCategory(category?: string, tags?: string[]): FoodCategory {
  // Umbrella tags such as "plant based foods and beverages" sit on bread and
  // cereal too, so they say nothing about the product being a drink.
  const value = [category ?? "", ...(tags ?? [])]
    .join(" ")
    .toLowerCase()
    .replace(/foods? and (?:beverages?|drinks?)/g, " ");
  if (
    /\b(beverages?|drinks?|waters?|juices?|sodas?|teas?|coffees?|smoothies?|lemonades?|bebidas?|boissons?|getr\u00e4nke?|refrescos?|zumos?|bibite|cola)\b/.test(
      value,
    )
  ) {
    return "beverage";
  }
  if (/(cheese|fromage|queso|k\u00e4se|formaggi)/.test(value)) return "cheese";
  if (/(\bolive oil\b|\boils?\b|huile|aceite|butter|margarine|\bfats\b|mati\u00e8res grasses)/.test(value)) {
    return "fat_oil";
  }
  return "general";
}
