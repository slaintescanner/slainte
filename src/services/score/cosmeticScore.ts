import type { Product } from "@/services/products/types";
import { bandFor } from "./thresholds";
import type { Concern, Confidence, ScoreBand } from "./types";
import { isSupplementProduct } from "./supplementScore";
import {
  assessCosmeticIngredients,
  isDeclaredFragranceAllergen,
  type CosmeticIngredientEntry,
} from "./cosmeticIngredients";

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
export function positionWeight(index: number, total: number): number {
  if (index < 5) return 1;
  if (index < 10) return 0.85;
  // Above 1%, INCI order is meaningful. Below that threshold, ingredients may
  // appear in any order, so the bottom third is treated as trace exposure.
  if (index >= Math.ceil((total * 2) / 3)) return 0.3;
  return 0.7;
}

/** Total points a single label can lose, so no product bottoms out on one line. */
const MAX_DEDUCTION = 85;
/** One fragrance-allergy risk, however many scent compounds the label declares. */
export const FRAGRANCE_ALLERGEN_MAX_DEDUCTION = 8;

/** A high-risk ingredient keeps a wash out of the Good band. */
const HIGH_RISK_CAP = 49;
/** Two or more high-risk ingredients put it in the Bad band. */
const MULTI_HIGH_RISK_CAP = 24;

const COSMETIC_SOURCES = ["open_beauty_facts"];

/** Catalogues that only carry non-food packs, so their labels take the ingredient path. */
const NON_FOOD_SOURCES = ["open_products_facts"];

/** Wording that only ever describes a household cleaning or laundry pack. */
export const HOUSEHOLD_PATTERN =
  /washing[- ]up liquid|dish ?(?:wash|washer|washing)|laundry|detergent|fabric (?:softener|conditioner)|bleach|limescale|descal|multi[- ]?surface|surface (?:cleaner|spray)|floor cleaner|bathroom cleaner|kitchen cleaner|toilet (?:cleaner|gel|duck)|oven cleaner|glass cleaner|disinfect|antibacterial spray|stain remover|liquitab|washing powder|dishwasher tablets?|air freshener|lessive|liquide vaisselle|lave[ -]?vaisselle|d[ée]tartrant|adoucissant|\blavages?\b|gel wc|nettoyant|détergent|javel/i;

/**
 * Cleaning brands that carry no food or personal-care line, used only when no
 * personal-care wording is present so "Dettol Hand Wash" stays personal care.
 */
export const HOUSEHOLD_BRAND_PATTERN =
  /\b(?:persil|ariel|domestos|cif|finish powerball|vanish|lenor|comfort|cajoline|skip|astonish|the pink stuff|flash|viakal|harpic|mr ?muscle|bold|surf|daz|fairy non ?bio)\b/i;


/**
 * Words that only ever describe a personal-care pack. Ambiguous food words
 * ("cream", "lotion", "serum", "soap", "foundation") are deliberately absent:
 * "Sour Cream & Chive" is not a body wash.
 */
export const COSMETIC_PATTERN =
  /hand ?(?:wash|soap)|body ?wash|bath ?soak|shower ?(?:gel|milk|cream|foam|oil|scrub)|body ?milk|cleansing milk|shampoo|conditioner|bar of soap|hand sanitiser|deodorant|antiperspirant|toothpaste|mouthwash|moisturis|moisturiz|body ?lotion|face ?(?:wash|cream|serum)|cleanser|micellar|sunscreen|sun cream|after ?sun|\bspf\b|makeup|make-up|lipstick|mascara|cosmetic|shaving|razor|hair ?(?:gel|spray|dye|oil|mask|food)|\bperfume\b|eau de/i;

/**
 * Packs whose names borrow food words but describe personal care or cleaning:
 * body butter, lip butter, milk bath, sugar scrub, coconut milk shampoo.
 * Checked before any food keyword so a wash can never take the food path.
 */
export const NON_FOOD_NAME_PATTERN =
  /(?:body|hair|lip|foot|hand|cuticle|whipped|cleansing|shea|cocoa|mango|murumuru) ?butter|(?:body|hand|foot|face|night|day|eye|shaving|shave|bleach|barrier|nappy|hair) ?cream|(?:milk|bubble|bath) ?(?:bath|soak|bomb)|(?:sugar|salt|coffee|body|face) ?(?:scrub|polish)|cream (?:cleanser|wash|bath|shower)|(?:coconut|almond|oat|rice|soy|goat) ?milk (?:shampoo|conditioner|shower|wash|soap|lotion|cream)|(?:honey|oat|coconut|milk|cocoa|almond|avocado|olive|argan|shea) (?:soap|body wash|shower gel|hand wash|shampoo|conditioner|scrub|mask)|talcum|baby ?(?:wipes?|oil|powder|lotion)|nail (?:polish|varnish)|lip ?(?:balm|gloss)|hair ?food|intimate wash|wet ?wipes?|nappies|nappy|toilet (?:roll|tissue|paper)|kitchen (?:roll|towel)|cat litter|washing ?machine|candle|light ?bulb|batter(?:y|ies)\b|sanitary (?:pads?|towels?|napkins?)|panty ?liners?|pant(?:y)? ?liners?|\btampons?\b|incontinence pads?|maternity pads?/i;

/** Clear food or drink wording keeps a product on the food path no matter what. */
export const FOOD_PATTERN =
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

/**
 * True when an ingredient list reads as a cosmetics or cleaning label rather
 * than a food one. Used by scoring and by categorisation, so the two can never
 * disagree about what a pack is.
 */
export function looksLikeInciList(ingredientsText: string | null | undefined): boolean {
  const text = ingredientsText ?? "";
  if (text.trim().length < 10) return false;
  return INCI_MARKERS.filter((pattern) => pattern.test(text)).length >= 2;
}

function looksLikeCosmeticLabel(product: Product): boolean {
  const n = product.nutriments;
  const hasNutrition = [n.energyKcal100g, n.sugars100g, n.saturatedFat100g, n.salt100g].some(
    (value) => typeof value === "number",
  );
  if (hasNutrition) return false;
  return looksLikeInciList(product.ingredientsText);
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


/** A cleaning or laundry pack, so the page can drop skin and diet wording. */
export function isHouseholdProduct(product: Product): boolean {
  const haystack = [
    product.category ?? "",
    ...(product.nutriments.categoryTags ?? []),
    product.brand ?? "",
    product.name,
  ]
    .join(" ")
    .toLowerCase();
  if (NON_FOOD_SOURCES.includes(product.source)) return true;
  return HOUSEHOLD_PATTERN.test(haystack);
}

/** Personal-care products get the ingredient-only path; food scoring is untouched. */
export function isCosmeticProduct(product: Product): boolean {
  // A vitamin listed in a beauty catalogue is still a supplement.
  if (isSupplementProduct(product)) return false;
  if (COSMETIC_SOURCES.includes(product.source)) return true;
  // A nutrition panel means food, whatever the name says.
  if (hasNutritionPanel(product)) return false;
  // Household-only catalogues never list a food, so their labels are read as ingredients.
  if (NON_FOOD_SOURCES.includes(product.source)) return true;
  const haystack = [
    product.category ?? "",
    ...(product.nutriments.categoryTags ?? []),
    product.brand ?? "",
    product.name,
  ]
    .join(" ")
    .toLowerCase();
  if (COSMETIC_PATTERN.test(haystack)) return true;
  // Food words borrowed by washes and lotions ("Body Butter", "Milk Bath").
  if (NON_FOOD_NAME_PATTERN.test(haystack)) return true;
  if (HOUSEHOLD_PATTERN.test(haystack)) return true;

  // An INCI list with no nutrition panel settles it before a food word in the
  // name ("Shower Milk", "Body Cream") can drag the pack onto the food path.
  if (looksLikeCosmeticLabel(product)) return true;
  if (FOOD_PATTERN.test(haystack)) return false;
  return false;
}



/** The shortest real INCI list on a wash still runs to several entries. */
const MIN_INCI_ENTRIES = 4;

export function calculateCosmeticScore(product: Product): CosmeticScoreResult | null {
  const text = product.ingredientsText?.trim();
  if (!text) return null;

  const ingredients = assessCosmeticIngredients(text);
  // A two-word marketing line ("Thyme, Tea Tree") is not an ingredient list:
  // scoring it would hand out a perfect score for missing information.
  // Genuine minimal formulas (baby powder: corn starch, tricalcium phosphate,
  // parfum) still score when every entry is a recognised INCI ingredient.
  if (ingredients.length < 2) return null;
  if (ingredients.length < MIN_INCI_ENTRIES && !ingredients.every((entry) => entry.known)) return null;
  if (!ingredients.some((entry) => entry.known)) return null;

  const counts: Record<Concern, number> = { high: 0, moderate: 0, low: 0, none: 0 };
  let deduction = 0;
  let fragranceAllergenDeduction = 0;
  // A label that names eleven fragrance allergens still has one fragrance problem,
  // so repeats of the same finding count once at full weight and little after that.
  const seenGroups = new Map<string, number>();

  ingredients.forEach((entry, index) => {
    if (!entry.known) return;
    counts[entry.concern] += 1;
    const group = entry.group ?? entry.name;
    const repeats = seenGroups.get(group) ?? 0;
    seenGroups.set(group, repeats + 1);
    const repeatWeight = repeats === 0 ? 1 : repeats < 3 ? 0.3 : 0.1;
    const weighted = BASE_DEDUCTION[entry.concern] * positionWeight(index, ingredients.length) * repeatWeight;
    if (isDeclaredFragranceAllergen(entry) && entry.concern !== "high") {
      fragranceAllergenDeduction += weighted;
    } else {
      // A high-risk ingredient never hides inside the contact-sensitizer cap.
      deduction += weighted;
    }
  });
  deduction += Math.min(fragranceAllergenDeduction, FRAGRANCE_ALLERGEN_MAX_DEDUCTION);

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
  const contactSensitizerCount = ingredients.filter(
    (entry) => entry.known && entry.concern !== "high" && isDeclaredFragranceAllergen(entry),
  ).length;
  const otherModerateCount = counts.moderate - ingredients.filter(
    (entry) => entry.known && entry.concern === "moderate" && isDeclaredFragranceAllergen(entry),
  ).length;
  if (contactSensitizerCount > 0) {
    reasons.push(
      `${contactSensitizerCount} declared fragrance allergen${contactSensitizerCount === 1 ? "" : "s"} share one capped deduction. These are contact sensitizers, not systemic health hazards.`,
    );
  }
  if (otherModerateCount > 0) {
    reasons.push(`${otherModerateCount} other ingredient${otherModerateCount > 1 ? "s" : ""} worth some attention.`);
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
