import type { Product } from "@/services/products/types";
import { bandFor } from "./thresholds";
import type { Concern, Confidence, ScoreBand } from "./types";
import { assessCosmeticIngredients, type CosmeticIngredientEntry } from "./cosmeticIngredients";

export interface CosmeticScoreResult {
  score: number;
  band: ScoreBand;
  confidence: Confidence;
  ingredients: CosmeticIngredientEntry[];
  /** Count of ingredients we could not assess. */
  unratedCount: number;
  counts: Record<Concern, number>;
  reasons: string[];
}

/** Points removed for one ingredient at full weight. */
const BASE_DEDUCTION: Record<Concern, number> = {
  high: 30,
  moderate: 12,
  low: 4,
  none: 0,
};

/** Ingredients printed first are present in larger amounts. */
function positionWeight(index: number): number {
  if (index < 5) return 1;
  if (index < 10) return 0.85;
  return 0.7;
}

/** Total points a single label can lose, so no product bottoms out on one line. */
const MAX_DEDUCTION = 85;

/** A high-risk ingredient keeps a wash out of the Good band. */
const HIGH_RISK_CAP = 49;
/** Two or more high-risk ingredients put it in the Bad band. */
const MULTI_HIGH_RISK_CAP = 24;

const COSMETIC_SOURCES = ["open_beauty_facts"];

/**
 * Words that only ever describe a personal-care pack. Ambiguous food words
 * ("cream", "lotion", "serum", "soap", "foundation") are deliberately absent:
 * "Sour Cream & Chive" is not a body wash.
 */
const COSMETIC_PATTERN =
  /hand ?(?:wash|soap)|body ?wash|bath ?soak|shower gel|shampoo|conditioner|bar of soap|hand sanitiser|deodorant|antiperspirant|toothpaste|mouthwash|moisturis|moisturiz|body ?lotion|face ?(?:wash|cream|serum)|cleanser|micellar|sunscreen|sun cream|after ?sun|\bspf\b|makeup|make-up|lipstick|mascara|cosmetic|shaving|razor|hair ?(?:gel|spray|dye|oil|mask)|\bperfume\b|eau de/i;

/** Clear food or drink wording keeps a product on the food path no matter what. */
const FOOD_PATTERN =
  /\bcakes?\b|crisps|biscuit|cookie|yog(?:h)?urt|chocolate|cheese|ice ?cream|coffee|\btea\b|snack|cereal|crackers?|bread|butter|milk|sauce|dressing|mayonnaise|ketchup|crema|drink|juice|water\b|beer|wine|soda|protein bar|sweets|candy|popcorn|nuts|rice|pasta|noodle|soup|meat|chicken|beef|pork|fish|salmon|egg|fruit|vegetable|flavour|flavor/i;


/**
 * INCI names that only ever appear on a personal-care label. Two or more of
 * these, with no nutrition panel, mean the pack is a cosmetic even when the
 * name Sláinte holds is too thin to say so.
 */
const INCI_MARKERS = [
  /\baqua\b/i,
  /\bparfum\b/i,
  /phenoxyethanol/i,
  /sodium hyaluronate/i,
  /cocamidopropyl/i,
  /(sodium|ammonium) (laureth|lauryl) sulfate/i,
  /dimethicone/i,
  /tocopheryl acetate/i,
  /butylene glycol/i,
  /cetearyl alcohol/i,
  /methylisothiazolinone/i,
  /dmdm hydantoin/i,
  /hydroxyacetophenone/i,
  /ethoxydiglycol/i,
  /\bpolysorbate\b/i,
  /disodium edta/i,
  /panthenol/i,
  /niacinamide/i,
  /\bpeg-\d/i,
];

function looksLikeCosmeticLabel(product: Product): boolean {
  const n = product.nutriments;
  const hasNutrition = [n.energyKcal100g, n.sugars100g, n.saturatedFat100g, n.salt100g].some(
    (value) => typeof value === "number",
  );
  if (hasNutrition) return false;
  const text = product.ingredientsText ?? "";
  if (text.trim().length < 10) return false;
  return INCI_MARKERS.filter((pattern) => pattern.test(text)).length >= 2;
}

function hasNutritionPanel(product: Product): boolean {
  const n = product.nutriments;
  return [
    n.energyKcal100g,
    n.sugars100g,
    n.saturatedFat100g,
    n.salt100g,
    n.protein100g,
    n.fibre100g,
    n.fat100g,
  ].some((value) => typeof value === "number");
}


/** Personal-care products get the ingredient-only path; food scoring is untouched. */
export function isCosmeticProduct(product: Product): boolean {
  if (COSMETIC_SOURCES.includes(product.source)) return true;
  // A nutrition panel means food, whatever the name says.
  if (hasNutritionPanel(product)) return false;
  const haystack = [
    product.category ?? "",
    ...(product.nutriments.categoryTags ?? []),
    product.brand ?? "",
    product.name,
  ]
    .join(" ")
    .toLowerCase();
  if (COSMETIC_PATTERN.test(haystack)) return true;
  if (FOOD_PATTERN.test(haystack)) return false;
  return looksLikeCosmeticLabel(product);
}



/** The shortest real INCI list on a wash still runs to several entries. */
const MIN_INCI_ENTRIES = 4;

export function calculateCosmeticScore(product: Product): CosmeticScoreResult | null {
  const text = product.ingredientsText?.trim();
  if (!text) return null;

  const ingredients = assessCosmeticIngredients(text);
  // A two-word marketing line ("Thyme, Tea Tree") is not an ingredient list:
  // scoring it would hand out a perfect score for missing information.
  if (ingredients.length < MIN_INCI_ENTRIES) return null;
  if (!ingredients.some((entry) => entry.known)) return null;

  const counts: Record<Concern, number> = { high: 0, moderate: 0, low: 0, none: 0 };
  let deduction = 0;

  ingredients.forEach((entry, index) => {
    if (!entry.known) return;
    counts[entry.concern] += 1;
    deduction += BASE_DEDUCTION[entry.concern] * positionWeight(index);
  });

  const unratedCount = ingredients.filter((entry) => !entry.known).length;

  let score = Math.round(100 - Math.min(deduction, MAX_DEDUCTION));
  if (counts.high >= 2) score = Math.min(score, MULTI_HIGH_RISK_CAP);
  else if (counts.high === 1) score = Math.min(score, HIGH_RISK_CAP);
  score = Math.max(0, Math.min(100, score));

  const knownShare = (ingredients.length - unratedCount) / ingredients.length;
  const confidence: Confidence =
    knownShare >= 0.8 ? "High" : knownShare >= 0.55 ? "Moderate" : "Low";

  const reasons: string[] = [];
  if (counts.high > 0) {
    reasons.push(
      counts.high === 1
        ? "Contains one high-risk ingredient, which caps the score."
        : `Contains ${counts.high} high-risk ingredients.`,
    );
  }
  if (counts.moderate > 0) {
    reasons.push(`${counts.moderate} ingredient${counts.moderate > 1 ? "s" : ""} worth some attention.`);
  }
  if (counts.high === 0 && counts.moderate === 0) {
    reasons.push("Nothing on this label carries an attention flag.");
  }
  if (unratedCount > 0) {
    reasons.push(`${unratedCount} ingredient${unratedCount > 1 ? "s" : ""} not rated yet.`);
  }

  return {
    score,
    band: bandFor(score).band,
    confidence,
    ingredients,
    unratedCount,
    counts,
    reasons,
  };
}
