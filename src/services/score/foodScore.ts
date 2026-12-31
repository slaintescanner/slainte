import { isLiveFruitFerment } from "./liveFruitFerment";
import { isPlainWater, plainWaterReasons, plainWaterScore } from "./plainWater";
import type { Product } from "@/services/products/types";
import { isPetFood } from "@/services/products/petFood";
import { claimsPalmOilFree } from "./summary";
import { reviewedFestiveCeiling } from "./festiveGroup";
import { festiveFruitPuddingCeiling } from "./festiveFruitPudding";
import { festiveBadTierCeiling, REVIEWED_SAUCE_SCORES } from "./festiveBadTiers";
import { irishChocolateScore } from "./irishChocolateTiers";
import { SHELF_STABLE_FERMENT_REASON, shelfStableFermentCeiling } from "./shelfStableFerments";
import { reviewedWaterKefirScore } from "./reviewedWaterKefir";
import {
  isArtisanButterConfectionery,
  wholeFoodTreatScore,
  wholeVegCrispScore,
} from "./wholeFoodTreat";
import { processedYogurtReasons } from "./processedReasons";
import { isChocolateLedConfectionery } from "./nutrientPanel";
import { effectiveSugars } from "./sugarTiers";
import { effectiveSaturatedFat, wholeFoodReasons } from "./wholeFoodSignals";
import {
  additivesFromIngredients,
  assessAdditives,
  ingredientScore,
  sweetenerCodes,
  sweetenerPenalty,
} from "./additives";
import {
  BAR_MAX,
  industrialCeiling,
  industrialIngredientsIn,
  industrialPenalty,
} from "./industrialIngredients";
import { nutriScore2023, resolveFoodCategory } from "./nutriScore2023";
import {
  ALCOHOL_FREE_PATTERN,
  ALCOHOL_BRAND_PATTERN,
  ALCOHOL_INGREDIENT_PATTERN,
  ALCOHOL_PATTERN,
  withoutSoftDrinkNames,
  ALCOHOL_STRENGTH_PATTERN,
  BEVERAGE_NAME_PATTERN,
  BREADED_PATTERN,
  CONDIMENT_DENSITY,
  CONDIMENT_PATTERN,
  EXTREME_NUTRIENTS,
  NUTRIENT_CUTOFFS,
  MEAT_PRESERVATIVE_CODES,
  PLAIN_WHOLE_FOOD_PATTERN,
  PROCESSED_MEAT_PATTERN,
  SCORE_CAPS,
  SCORE_FLOORS,
  SCORE_WEIGHTS,
  SEASONING_PATTERN,
  SNACK_DENSITY,
  SNACK_PATTERN,
  SWEET_BAKERY_DENSITY,
  ADDED_SUGAR_PATTERN,
  DAIRY_DRINK_PATTERN,
  LIVE_FERMENTED_DRINK_PATTERN,
  LIVE_SODA_PATTERN,
  LIVE_SODA_MAX_SUGARS,
  LIVE_SODA_EXCLUDED_PATTERN,
  SUGARY_DRINK_SUGARS,
  isJunkProteinBar,
  SWEET_BAKERY_PATTERN,
  REFINED_SYRUP_PATTERN,
  REFINED_SYRUP_MAX,
  UNKNOWN_INGREDIENTS_SCORE,
  bandFor,
} from "./thresholds";

import type { Confidence, ConfidenceCheck, SláinteScoreResult, ScoreBand } from "./types";

/** True when one nutrient is extreme enough to dominate the whole product. */
function hasExtremeNutrient(product: Product): boolean {
  const n = product.nutriments;
  return (
    (n.salt100g !== undefined && n.salt100g >= EXTREME_NUTRIENTS.salt100g) ||
    (n.sugars100g !== undefined && n.sugars100g >= EXTREME_NUTRIENTS.sugars100g) ||
    (n.saturatedFat100g !== undefined && n.saturatedFat100g >= EXTREME_NUTRIENTS.saturatedFat100g)
  );
}

/** Text used to classify a product by name, brand and category tags. */

function classificationText(product: Product): string {
  return [product.name, product.brand, product.category, ...(product.nutriments.categoryTags ?? [])]
    .filter(Boolean)
    .join(" ");
}

/** True for table salts, seasonings and stock cubes, which are eaten in grams. */
function isSeasoning(product: Product): boolean {
  if (/\bice\s*cream|gelato|frozen\s+(?:yogh?urt|dessert)\b/i.test(classificationText(product)))
    return false;
  return SEASONING_PATTERN.test(classificationText(product));
}

/** True for sauces, dressings and condiments, which are eaten by the spoon. */
function isCondiment(product: Product): boolean {
  const text = classificationText(product);
  if (!CONDIMENT_PATTERN.test(text)) return false;
  // A sweet chilli flavour does not turn a bag of nuts into a sauce. Keep the
  // cap where an actual condiment word remains after removing that flavour.
  if (
    /\b(?:almonds?|cashews?|hazelnuts?|macadamias?|peanuts?|pecans?|pistachios?|walnuts?)\b/i.test(
      product.name,
    )
  ) {
    const withoutSweetChilli = product.name.replace(/sweet chill?i/gi, "");
    if (!CONDIMENT_PATTERN.test(withoutSweetChilli)) return false;
  }
  return true;
}

/** True when a condiment is dense enough per 100 g to be capped at Poor. */
function isDenseCondiment(product: Product): boolean {
  if (!isCondiment(product)) return false;
  const n = product.nutriments;
  return (
    (n.fat100g !== undefined && n.fat100g >= CONDIMENT_DENSITY.fat100g) ||
    (n.salt100g !== undefined && n.salt100g >= CONDIMENT_DENSITY.salt100g) ||
    (n.sugars100g !== undefined && n.sugars100g >= CONDIMENT_DENSITY.sugars100g)
  );
}

/** True for crisps and other fried or extruded savoury snacks. */
function isSavourySnack(product: Product): boolean {
  return SNACK_PATTERN.test(classificationText(product));
}

/** True when a savoury snack is dense enough per 100 g to be capped at Poor. */
function isDenseSnack(product: Product): boolean {
  if (!isSavourySnack(product)) return false;
  const n = product.nutriments;
  return (
    (n.fat100g !== undefined && n.fat100g >= SNACK_DENSITY.fat100g) ||
    (n.salt100g !== undefined && n.salt100g >= SNACK_DENSITY.salt100g)
  );
}

/** True for donuts, cakes, pastries, biscuits, sweets and chocolate bars. */
export function isSweetBakery(product: Product): boolean {
  // Protein bars named after a flavour ("Cookie Dough") are not bakery.
  if (
    /\bprotein bars?\b/i.test(classificationText(product)) &&
    !isChocolateLedConfectionery(product)
  )
    return false;
  // Puffed corn and rice cakes are crispbreads, even with a chocolate coating.
  if (
    /\b(corn|rice) ?cakes?\b/i.test(classificationText(product)) &&
    !isChocolateLedConfectionery(product)
  )
    return false;
  return (
    SWEET_BAKERY_PATTERN.test(classificationText(product)) || isChocolateLedConfectionery(product)
  );
}

/**
 * True when a sweet bakery item is dense enough per 100 g to be capped at Bad.
 * With no sugar or saturated fat figures at all the item is assumed dense: a
 * donut with missing nutrition is still a donut.
 */
function isDenseSweetBakery(product: Product): boolean {
  if (!isSweetBakery(product)) return false;
  const n = product.nutriments;
  if (n.sugars100g === undefined && n.saturatedFat100g === undefined) return true;
  return (
    (n.sugars100g !== undefined && n.sugars100g >= SWEET_BAKERY_DENSITY.sugars100g) ||
    (n.saturatedFat100g !== undefined &&
      n.saturatedFat100g >= SWEET_BAKERY_DENSITY.saturatedFat100g)
  );
}

/** True for breaded, battered or crumbed products such as kievs and goujons. */
function isBreaded(product: Product): boolean {
  return BREADED_PATTERN.test(classificationText(product));
}

/** True for sausages, bacon, ham, salami and other processed meats. */
function isProcessedMeat(product: Product): boolean {
  const text = classificationText(product);
  if (/\b(vegan|vegetarian|meat.?free|plant.?based|meatless)\b/i.test(text)) return false;
  return PROCESSED_MEAT_PATTERN.test(text);
}

/**
 * True for a plain fresh food such as a chicken breast, a salmon fillet or a
 * carrot, where an empty ingredient list means there is nothing to list rather
 * than a record with data missing.
 */
function isPlainWholeFood(product: Product): boolean {
  if (isBreaded(product) || isCondiment(product) || isSeasoning(product)) return false;
  if (isSavourySnack(product) || isSweetBakery(product)) return false;
  if (isProcessedMeat(product)) return false;
  return PLAIN_WHOLE_FOOD_PATTERN.test(classificationText(product));
}

/**
 * True for wine, beer, cider and spirits. Alcohol free versions are excluded, so
 * a 0.0% cider is still scored on its own label.
 */
/** Alcohol explanations: the cap is the story, so no praise for a light panel. */
function alcoholReasons(product: Product): string[] {
  const n = product.nutriments;
  const lines = ["Capped at 20 Bad: alcohol is the health story, whatever the label says."];
  if (n.energyKcal100g !== undefined) {
    lines.push(
      `Low sugar and fat do not offset the alcohol, and its calories are still ${round2(n.energyKcal100g)} kcal per 100ml.`,
    );
  }
  return lines;
}

function isAlcoholic(product: Product): boolean {
  const text = classificationText(product);
  if (ALCOHOL_FREE_PATTERN.test(text)) return false;
  // A pudding, pie or cake with a splash of brandy is still a baked good: the
  // sugar is the story there, not the alcohol. A real drink states its strength.
  if (isSweetBakery(product) && !ALCOHOL_STRENGTH_PATTERN.test(text)) return false;
  // Whiskey or liqueur chocolates are chocolate first: score the bar, not the splash.
  if (/chocolate|cocoa|cacao|truffle|praline/i.test(text) && !ALCOHOL_STRENGTH_PATTERN.test(text))
    return false;
  if (ALCOHOL_PATTERN.test(withoutSoftDrinkNames(text)) || ALCOHOL_BRAND_PATTERN.test(text)) return true;
  // Some records carry a bare brand name ("Stonewell") and only the ingredients
  // reveal the drink. Cider vinegar in a food must not trigger this.
  const ingredients = (product.ingredientsText ?? "").trim();
  if (ALCOHOL_FREE_PATTERN.test(ingredients)) return false;
  return ALCOHOL_INGREDIENT_PATTERN.test(ingredients);
}

/**
 * Sugar per 100 ml when the product is a water-based soft drink with added
 * sugar at or above the lower sugar-tax line, otherwise null. Milk drinks,
 * alcohol and plain juice are left to their own rules.
 */
function sugaryDrinkSugars(product: Product, category: string): number | null {
  if (category !== "beverage") return null;
  const sugars = product.nutriments.sugars100g;
  if (sugars === undefined || sugars < SUGARY_DRINK_SUGARS.lower) return null;
  if (isAlcoholic(product)) return null;
  const ingredients = product.ingredientsText ?? "";
  if (DAIRY_DRINK_PATTERN.test(`${classificationText(product)} ${ingredients}`)) return null;
  if (!ADDED_SUGAR_PATTERN.test(ingredients)) return null;
  // A real ferment is judged on its panel like kefir, unless it is still in the
  // higher sugar-tax band, where it drinks like a sweetened soda.
  if (isLiveFermentedDrink(product) && sugars < SUGARY_DRINK_SUGARS.higher) return null;
  if (isCleanLiveSoda(product)) return null;
  return sugars;
}

/** A low-sugar soda with live cultures or prebiotic fibre and no artificial sweeteners or preservatives. */
export function isCleanLiveSoda(product: Product): boolean {
  if (isAlcoholic(product)) return false;
  const ingredients = product.ingredientsText ?? "";
  const sugars = product.nutriments.sugars100g;
  if (sugars === undefined || sugars >= LIVE_SODA_MAX_SUGARS) return false;
  return LIVE_SODA_PATTERN.test(ingredients) && !LIVE_SODA_EXCLUDED_PATTERN.test(ingredients);
}

/** Kombucha or water kefir brewed with a live culture. */
export function isLiveFermentedDrink(product: Product): boolean {
  if (isAlcoholic(product)) return false;
  // The brand is left out: a maker called "... Kombucha" also sells unfermented sodas.
  const text = [
    product.name,
    product.category,
    ...(product.nutriments.categoryTags ?? []),
    product.ingredientsText,
  ]
    .filter(Boolean)
    .join(" ");
  return LIVE_FERMENTED_DRINK_PATTERN.test(text);
}

/** Beverage detection for records that arrive with no category of their own. */
const YOGURT_PATTERN = /\byog(?:h)?urts?\b|\bquark\b|\bskyr\b|\bfromage\s+frais\b/i;

/**
 * A pot eaten with a spoon: the name or the shelf says yogurt and nothing says
 * drink. "Latte" or "kefir" in such a name is a flavour or a culture, not a drink.
 */
function isSpoonableYogurt(product: Product): boolean {
  const name = [product.name, product.brand].filter(Boolean).join(" ");
  const shelf = [product.category ?? "", ...(product.nutriments.categoryTags ?? [])].join(" ");
  if (/drink/i.test(name) || /drink|beverage/i.test(shelf)) return false;
  return YOGURT_PATTERN.test(name) || YOGURT_PATTERN.test(shelf);
}

function looksLikeBeverage(product: Product): boolean {
  if (isSpoonableYogurt(product)) return false;
  return (
    BEVERAGE_NAME_PATTERN.test([product.name, product.brand].filter(Boolean).join(" ")) ||
    isLiveFermentedDrink(product)
  );
}

/** A heavily engineered yogurt cannot use protein to offset two artificial sweeteners. */
function isDoubleSweetenedProcessedYogurt(
  product: Product,
  sweetenerCount: number,
  industrialCount: number,
): boolean {
  return (
    sweetenerCount >= 2 && industrialCount >= 3 && YOGURT_PATTERN.test(classificationText(product))
  );
}

/**
 * True for an unprocessed, additive-free food with a single ingredient, such as
 * honey, nuts, plain yoghurt or olive oil. These are never ranked below an
 * ultra-processed snack.
 */
function isWholeFood(product: Product, additiveTags: string[]): boolean {
  if (product.novaGroup !== undefined && product.novaGroup > 2) return false;
  if (additiveTags.length > 0) return false;
  if (
    isCondiment(product) ||
    isSeasoning(product) ||
    isSavourySnack(product) ||
    isSweetBakery(product) ||
    isBreaded(product) ||
    isAlcoholic(product) ||
    // A chocolate record with a one-line ingredient list ("milk chocolate") is a
    // thin label, not a single-ingredient whole food.
    /chocolate|cocoa|cacao|\bsweets\b|\bcandy\b|\bfudge\b|\btoffee\b/i.test(
      classificationText(product),
    )
  ) {
    return false;
  }

  const text = product.ingredientsText;
  if (!text) return product.novaGroup === 1 || product.novaGroup === 2;

  const parts = text
    .split(/,|;|\(|\)/)
    .map((part) => part.trim())
    .filter((part) => part.length > 1);
  return parts.length <= 2;
}

/**
 * Plain oats, honey and similar single-ingredient staples often leave salt off
 * the panel altogether. Only those foods may score it as zero. A processed or
 * multi-ingredient food still needs its declared salt figure.
 */
export function usesZeroSaltDefault(product: Product): boolean {
  if (product.nutriments.salt100g !== undefined) return false;
  if (isPlainWholeFood(product)) return true;
  const additiveTags = [...product.additives, ...additivesFromIngredients(product.ingredientsText)];
  if (isWholeFood(product, additiveTags)) return true;
  return !(product.ingredientsText ?? "").trim() && isSingleIngredientStaple(product);
}

/**
 * Minimum label data a food needs before it gets a number: energy, sugars,
 * saturated fat and normally salt per 100 g, plus a usable ingredient list. A
 * category is required for source records, but a confirmed photo of the full
 * label is enough: the scorer already recognises drinks by name and otherwise
 * uses the general food scale. Undeclared salt defaults to zero only for plain
 * single-ingredient foods. Other missing values are never read as zero. A
 * plain fresh food has nothing to list, so it only needs the nutrition panel.
 */
export function meetsFoodMinimumData(product: Product): boolean {
  if (isPetFood(product)) return false;
  // Plain bottled water carries no nutrition panel by law, and needs none to be scored.
  if (isPlainWater(product)) return true;
  const n = product.nutriments;
  const basePanel = [n.energyKcal100g, n.sugars100g, n.saturatedFat100g].every(
    (value) => typeof value === "number" && Number.isFinite(value),
  );
  const saltUsable =
    (typeof n.salt100g === "number" && Number.isFinite(n.salt100g)) || usesZeroSaltDefault(product);
  if (!basePanel || !saltUsable) return false;
  const hasCategory = Boolean(product.category?.trim()) || (n.categoryTags?.length ?? 0) > 0;
  if (!hasCategory && product.source !== "label_photo") return false;
  const text = (product.ingredientsText ?? "").trim();
  const usableIngredients = text.length >= 3 && /\p{L}{3}/u.test(text);
  return usableIngredients || isPlainWholeFood(product) || isSingleIngredientStaple(product);
}

/**
 * A pack whose name is the whole ingredient list, such as "Honey", "Olive Oil"
 * or "Sesame Seeds". The name is matched end to end, so "Honey Nut Cornflakes"
 * or "Garlic Bread" still need a real ingredient list.
 */
const SINGLE_INGREDIENT_NAME =
  /^(?:(?:pure|raw|clear|set|irish|organic|natural|extra virgin|virgin|light|plain|whole|chopped|dried|roasted|unsalted)\s+)*(?:honey|olive oil|rapeseed oil|sunflower oil|sesame seeds|pumpkin seeds|sunflower seeds|chia seeds|flaxseeds?|linseeds?|garlic|almonds|walnuts|cashews?|hazelnuts|peanuts|porridge oats|rolled oats|oats)$/i;

function isSingleIngredientStaple(product: Product): boolean {
  return SINGLE_INGREDIENT_NAME.test((product.name ?? "").trim());
}

export function scoreBand(score: number): ScoreBand {
  return bandFor(score).band;
}

function qualitySignals(product: Product): number {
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

  // Fibre and protein are rewarded inside the nutrition model, so this part
  // only reads processing level and ingredient-list length.
  const ingredientCount = product.ingredientsText
    ? product.ingredientsText.split(/,|;/).filter((part) => part.trim().length > 1).length
    : undefined;
  if (ingredientCount !== undefined) {
    if (ingredientCount <= 5) score += 10;
    else if (ingredientCount > 20) score -= 10;
  }

  // Sweeteners are handled by the dedicated bounded penalty, not counted twice here.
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
  sweeteners: number,
): string[] {
  const reasons: string[] = [];
  const n = product.nutriments;

  if (isCondiment(product)) {
    reasons.push("Scored per 100 g; sauces and dressings are dense for their weight.");
  }

  if (isSweetBakery(product)) {
    // A chocolate bar is not bakery, so it is named as what it is.
    reasons.push(/chocolate/i.test(product.category ?? "") || isChocolateLedConfectionery(product)
      ? "Chocolate bars are dense in sugar and fat for their weight."
      : "Sweet bakery items are dense in sugar and fat for their weight.");
  }

  if (nutritionScore >= NUTRIENT_CUTOFFS.nutritionStrong) {
    reasons.push("Strong nutritional profile for its category.");
  } else if (nutritionScore >= NUTRIENT_CUTOFFS.nutritionMiddling) {
    reasons.push("Middling nutritional profile for its category.");
  } else {
    reasons.push("Weak nutritional profile for its category.");
  }

  if (n.sugars100g !== undefined && n.sugars100g >= NUTRIENT_CUTOFFS.sugarsHigh) {
    reasons.push(`High in sugars at ${round2(n.sugars100g)}g per 100g.`);
  } else if (n.sugars100g !== undefined && n.sugars100g <= NUTRIENT_CUTOFFS.sugarsLow) {
    reasons.push(`Low in sugars at ${round2(n.sugars100g)}g per 100g.`);
  }

  if (n.salt100g !== undefined && n.salt100g >= NUTRIENT_CUTOFFS.saltHigh) {
    reasons.push(`Salt is on the high side at ${round2(n.salt100g)}g per 100g.`);
  }

  if (n.fibre100g !== undefined && n.fibre100g >= NUTRIENT_CUTOFFS.fibreGood) {
    const from = n.fibre100gEstimated === true ? "an estimated " : "";
    reasons.push(`Good source of fibre at ${from}${round2(n.fibre100g)}g per 100g.`);
  }

  const high = flagged.filter((item) => item.concern === "high");
  const moderate = flagged.filter((item) => item.concern === "moderate");
  if (high.length) {
    reasons.push(`Contains ${high.length} additive Sláinte classifies as high concern.`);
  } else if (moderate.length) {
    reasons.push(`Contains ${moderate.length} additive with a moderate level of concern.`);
  } else if (ingredients >= NUTRIENT_CUTOFFS.noAdditiveConcern) {
    reasons.push("No additives of concern found in the listed ingredients.");
  }

  if (sweeteners >= 2) {
    reasons.push(`Sweetened with ${sweeteners} artificial sweeteners rather than one.`);
  } else if (sweeteners === 1) {
    reasons.push("Contains an artificial sweetener in place of sugar.");
  }

  if (product.novaGroup === 4 && quality < 60) {
    reasons.push("Ingredient list shows signs of heavy processing, shown here as context.");
  }

  return reasons.slice(0, 5);
}

const CULINARY_PASTE_PATTERN =
  /\b(miso|gochujang|doenjang|harissa|(curry|tom yum|laksa|rendang|tandoori|tikka|korma|madras|jalfrezi|balti|massaman|chilli|chili|garlic|ginger|lemongrass|sambal|shrimp|tamarind) paste|sambal|rempah)\b/i;
const NOT_A_PASTE =
  /\b(sauce|caramel|burger|noodles?|crisps?|chocolate|dressing|marinade|glaze|bbq|teriyaki|ramen|crackers?|snack|toppings|ready meal|rice cakes?|soup with)\b/i;
const FILLER = /\b(sugar|glucose|syrup|starch|maltodextrin|modified|flour|cornflour|thickener)\b/i;
const AROMATIC =
  /\b(chill?i|chili|garlic|ginger|galangal|lemongrass|lime|onion|shallot|coriander|cumin|turmeric|paprika|cardamom|cinnamon|clove|fennel|fenugreek|mustard seed|pepper|herb|spice|tamarind|basil|mint|anchovy|shrimp|fish sauce|soy ?beans?|soya ?beans?|rice|koji|barley)\b/i;
/** Clean culinary pastes (miso, curry pastes) are a seasoning base used by the spoon. */
export const CULINARY_PASTE_FLOOR = 65;

/**
 * True for a cooking paste or miso whose list leads with real aromatics and
 * carries no flagged additives or sweeteners. Its per-100 g salt is diluted
 * across a whole pot, so it is held at the bottom of Good instead of Poor.
 */
export function isCleanCulinaryPaste(
  product: Product,
  flaggedCount: number,
  sweetenerCount: number,
): boolean {
  const text = `${product.name} ${product.category ?? ""}`;
  if (!CULINARY_PASTE_PATTERN.test(text) || NOT_A_PASTE.test(product.name)) return false;
  const list = product.ingredientsText?.trim();
  if (!list || flaggedCount > 0 || sweetenerCount > 0) return false;
  const parts = list
    .split(/,|;/)
    .map((part) => part.trim())
    .filter(Boolean);
  const top = parts.slice(0, 3);
  // Water and oil carry a paste; starch, flour or sugar near the top is filler.
  if (top.some((part) => FILLER.test(part))) return false;
  if (!top.some((part) => AROMATIC.test(part))) return false;
  return parts.filter((part) => AROMATIC.test(part)).length >= (/miso/i.test(text) ? 2 : 4);
}

const OIL = /\b(oil|fat)\b/i;
const WATER = /^water\b/i;

/**
 * The floor for a clean paste, graded by what is actually in the jar: a list
 * led by real aromatics sits higher than one carried by water, oil and starch.
 * Kept between 58 and 74, so a paste is always Good but never Excellent.
 */
export function culinaryPasteFloor(product: Product): number {
  const parts = (product.ingredientsText ?? "")
    .split(/,|;/)
    .map((p) => p.trim())
    .filter(Boolean);
  const top = parts.slice(0, 3);
  let floor = 70;
  if (parts[0] && AROMATIC.test(parts[0]) && !WATER.test(parts[0]) && !OIL.test(parts[0]))
    floor += 4;
  if (parts.filter((p) => AROMATIC.test(p)).length >= 6) floor += 2;
  if (top.some((p) => OIL.test(p))) floor -= 3;
  floor -= 3 * parts.filter((p) => FILLER.test(p)).length;
  return Math.max(58, Math.min(74, floor));
}

/** True when a paste is padded with oil, starch or sugar. */
export function pasteIsPadded(product: Product): boolean {
  const parts = (product.ingredientsText ?? "")
    .split(/,|;/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.slice(0, 3).some((p) => OIL.test(p)) || parts.some((p) => FILLER.test(p));
}

/** Deterministic Sláinte Food Score. No AI involved in the calculation. */
/**
 * The ingredient list with every compound ingredient's brackets removed, at any
 * nesting depth. A class label such as "Sweetener (Sucralose)" keeps its
 * bracket, since there the bracket names the ingredient itself.
 */
function topLevelIngredients(text?: string): string | undefined {
  if (!text) return undefined;
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth++;
    if ((ch === ")" || ch === "]") && depth > 0) depth--;
    if (ch === "," && depth === 0) {
      parts.push(current);
      current = "";
    } else current += ch;
  }
  parts.push(current);
  return parts
    .map((part) => {
      const t = part.trim();
      if (/^(sweeteners?|edulcorants?)\b/i.test(t)) return t;
      let out = "";
      let d = 0;
      for (const ch of t) {
        if (ch === "(" || ch === "[") d++;
        else if ((ch === ")" || ch === "]") && d > 0) d--;
        else if (d === 0) out += ch;
      }
      return out;
    })
    .join(", ");
}

export function calculateFoodScore(product: Product): SláinteScoreResult {
  const resolved = resolveFoodCategory(product.category, product.nutriments.categoryTags);
  // A drink with no stored category was being read on the general food scale,
  // where its sugar looks unremarkable. The name settles it instead.
  const category = resolved === "general" && looksLikeBeverage(product) ? "beverage" : resolved;

  const earlyTags = [...product.additives, ...additivesFromIngredients(product.ingredientsText)];
  const nutrition = nutriScore2023(
    {
      sweetened: sweetenerCodes(earlyTags).length > 0,
      energyKcal100g: product.nutriments.energyKcal100g,
      sugars100g: effectiveSugars(
        product.nutriments.sugars100g,
        product.nutriments.fibre100g,
        product.ingredientsText,
      ),
      saturatedFat100g: effectiveSaturatedFat(product),
      fat100g: product.nutriments.fat100g,
      salt100g: product.nutriments.salt100g ?? (usesZeroSaltDefault(product) ? 0 : undefined),
      fibre100g: product.nutriments.fibre100g,
      protein100g: product.nutriments.protein100g,
      fruitVegetablePulsePercent: product.nutriments.fruitVegetablePulse100g,
    },
    category,
  );

  // Source additive tags are often thin, so the ingredients text is read as a
  // fallback for anything the source did not tag.
  const additiveTags = [...product.additives, ...additivesFromIngredients(product.ingredientsText)];
  // Packaging gases (nitrogen, argon, helium) leave nothing in the food, so they are not listed as additives.
  const flagged = assessAdditives(
    additiveTags.filter((tag) => !/^(?:[a-z]{2}:)?e\s?9(?:38|39|41)$/i.test(tag.trim())),
  );
  // An unknown label is neutral, not clean: with no ingredient list and no
  // additive tags there is nothing to award full marks to. A plain fresh food is
  // the exception, since a chicken breast or a carrot has nothing to list.
  const unknownLabel =
    !product.ingredientsText && additiveTags.length === 0 && !isPlainWholeFood(product);
  const industrial = industrialIngredientsIn(product.ingredientsText);
  const ingredients = unknownLabel
    ? UNKNOWN_INGREDIENTS_SCORE
    : Math.max(0, ingredientScore(flagged) - industrialPenalty(industrial));

  const sweeteners = sweetenerCodes(additiveTags);
  // A sweetener that appears only inside a compound ingredient's brackets
  // (for example sucralose in a whey concentrate) is a trace carried in by a
  // bought-in component, so it costs half the usual penalty. Caps still apply.
  const topLevelSweeteners = sweetenerCodes([
    ...product.additives,
    ...additivesFromIngredients(topLevelIngredients(product.ingredientsText)),
  ]);
  const subIngredientOnly = sweeteners.length > 0 && topLevelSweeteners.length === 0;
  const fullPenalty = sweetenerPenalty(sweeteners.length);
  const penalty = subIngredientOnly ? Math.floor(fullPenalty / 2) : fullPenalty;
  const quality = qualitySignals(product);

  const weighted =
    nutrition.normalizedScore * SCORE_WEIGHTS.nutrition +
    ingredients * SCORE_WEIGHTS.ingredients +
    quality * SCORE_WEIGHTS.quality;

  // A clean additive list lifts a product, but only so far above what its own
  // nutrition supports, and a sweetened product never reaches Excellent. When a
  // single nutrient is extreme, or the product is a seasoning, condiment,
  // savoury snack or sweet bakery item, that headroom is suspended entirely.
  const drinkSugars = sugaryDrinkSugars(product, category);
  const noHeadroom =
    drinkSugars !== null ||
    hasExtremeNutrient(product) ||
    isSeasoning(product) ||
    isCondiment(product) ||
    isSavourySnack(product) ||
    isSweetBakery(product) ||
    isBreaded(product) ||
    isAlcoholic(product) ||
    isProcessedMeat(product);

  const ceilings = [
    100,
    nutrition.normalizedScore + (noHeadroom ? 0 : SCORE_CAPS.nutritionHeadroom),
  ];
  if (sweeteners.length > 0) ceilings.push(SCORE_CAPS.sweetenedMax);
  // A sweetener-only drink offers nothing nutritionally, so it sits with the
  // lower sugar-tax drinks and is never presented as Good.
  if (sweeteners.length > 0 && category === "beverage") ceilings.push(SCORE_CAPS.sweetDrinkMax);
  const doubleSweetenedYogurt = isDoubleSweetenedProcessedYogurt(
    product,
    sweeteners.length,
    industrial.length,
  );
  if (doubleSweetenedYogurt) ceilings.push(SCORE_CAPS.sweetenedYogurtMax);
  if (isDenseCondiment(product)) ceilings.push(SCORE_CAPS.condimentMax);
  const reviewedSauce = REVIEWED_SAUCE_SCORES[product.barcode];
  if (reviewedSauce !== undefined) ceilings.push(reviewedSauce);
  const shelfStableFerment = shelfStableFermentCeiling(product.barcode);
  if (shelfStableFerment !== undefined) ceilings.push(shelfStableFerment);
  if (isDenseSnack(product)) ceilings.push(SCORE_CAPS.snackMax);
  if (isDenseSweetBakery(product)) {
    const n = product.nutriments;
    const lighter =
      n.sugars100g !== undefined &&
      n.sugars100g < 25 &&
      n.saturatedFat100g !== undefined &&
      n.saturatedFat100g < 5;
    const fruitPuddingCeiling = festiveFruitPuddingCeiling(product);
    const bakeryCeiling = reviewedFestiveCeiling(
      product,
      fruitPuddingCeiling ??
        (isArtisanButterConfectionery(product)
          ? SCORE_CAPS.artisanButterConfectioneryMax
          : (claimsPalmOilFree(product)
              ? SCORE_CAPS.sweetBakeryPalmFreeMax
              : SCORE_CAPS.sweetBakeryMax) + (lighter ? SCORE_CAPS.lighterSweetBonus : 0)),
    );
    ceilings.push(festiveBadTierCeiling(product, bakeryCeiling) ?? bakeryCeiling);
  }
  if (isAlcoholic(product)) ceilings.push(SCORE_CAPS.alcoholMax);
  if (drinkSugars !== null) {
    ceilings.push(
      drinkSugars >= SUGARY_DRINK_SUGARS.higher
        ? SCORE_CAPS.sugaryDrinkMax
        : SCORE_CAPS.sweetDrinkMax,
    );
  }
  const processedMeat = isProcessedMeat(product);
  const meatPreservatives = processedMeat
    ? [
        ...new Set(
          additiveTags
            .map((tag) =>
              tag
                .toUpperCase()
                .replace(/^[A-Z]{2}:/, "")
                .replace(/\s/g, ""),
            )
            .filter((code) => MEAT_PRESERVATIVE_CODES.test(code))
            .map((code) => code.match(/^E\d{3}/)![0]),
        ),
      ]
    : [];
  if (processedMeat) {
    ceilings.push(
      meatPreservatives.length > 0 ? SCORE_CAPS.preservedMeatMax : SCORE_CAPS.processedMeatMax,
    );
  }
  const junkBar = isJunkProteinBar(
    `${product.name} ${product.brand ?? ""} ${product.category ?? ""}`,
    product.ingredientsText ?? "",
  );
  if (junkBar) ceilings.push(SCORE_CAPS.junkProteinBarMax);
  // Excellent is kept for labels free of industrial ingredients and for foods
  // that are not bars, so a clean-looking protein bar tops out at Good.
  // A live kefir or yogurt with real fruit is not held at Good by a plain
  // starch and a natural flavouring; its sugar still counts in its own numbers.
  if (!isLiveFruitFerment(product, industrial, sweeteners.length)) {
    ceilings.push(industrialCeiling(industrial.length));
  }
  if (/\bbars?\b/i.test(classificationText(product))) ceilings.push(BAR_MAX);

  const capped = Math.max(0, Math.min(...ceilings, Math.round(weighted - penalty)));
  // An unprocessed, single-ingredient food is never ranked below a processed
  // snack or sauce, however high one of its natural nutrients runs.
  const refinedSyrup =
    category !== "beverage" &&
    (product.nutriments.sugars100g ?? 0) >= 50 &&
    REFINED_SYRUP_PATTERN.test(`${product.name} ${product.ingredientsText ?? ""}`);
  const score = refinedSyrup
    ? Math.min(capped, REFINED_SYRUP_MAX)
    : isWholeFood(product, additiveTags)
      ? Math.max(capped, SCORE_FLOORS.wholeFood)
      : capped;
  const culinaryPaste = isCleanCulinaryPaste(
    product,
    flagged.filter((item) => item.concern !== "none").length,
    sweeteners.length,
  );
  const treatScore = wholeFoodTreatScore(product);
  const vegCrispScore = wholeVegCrispScore(product);
  const water = isPlainWater(product);
  const finalScore = water
    ? plainWaterScore(product)
    : treatScore !== null
      ? treatScore
      : vegCrispScore !== null
        ? vegCrispScore
        : isDenseSweetBakery(product) && isArtisanButterConfectionery(product)
          ? SCORE_CAPS.artisanButterConfectioneryMax
          : reviewedWaterKefirScore(
              product.barcode,
              irishChocolateScore(
                product.barcode,
                culinaryPaste ? Math.max(score, culinaryPasteFloor(product)) : score,
              ),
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
    score: finalScore,
    band: scoreBand(finalScore),
    culinaryPaste,
    confidence: confidenceOf(checks),
    confidenceChecks: checks,
    nutrition,
    ingredientScore: ingredients,
    qualityScore: quality,
    sweetenerCount: sweeteners.length,
    sweetenerPenalty: penalty,
    additives: flagged,
    flaggedIngredients: flagged.filter((item) => item.concern !== "none"),
    criticalFlag: flagged.some((item) => item.concern === "high"),
    reasons: water
      ? plainWaterReasons(product)
      : isAlcoholic(product)
        ? alcoholReasons(product)
        : doubleSweetenedYogurt
          ? processedYogurtReasons(
              product,
              finalScore,
              scoreBand(finalScore),
              flagged,
              sweeteners,
              industrial,
            )
          : ([] as string[])
              .concat(
                treatScore !== null
                  ? [
                      "Whole-food treat: mostly whole nuts with a short kitchen ingredient list and no additives, so it is not capped like industrial confectionery.",
                    ]
                  : [],
              )
              .concat(
                vegCrispScore !== null
                  ? [
                      "Whole-vegetable crisps: just sliced vegetables, oil and salt with no additives, so it is not capped like flavoured industrial crisps.",
                    ]
                  : [],
              )
              .concat(shelfStableFerment !== undefined ? [SHELF_STABLE_FERMENT_REASON] : [])
              .concat(wholeFoodReasons(product))
              .concat(
                culinaryPaste
                  ? [
                      "Clean culinary paste: real aromatics with no flagged additives, used by the spoonful, so its salt is spread across the whole dish.",
                    ]
                  : [],
              )
              .concat(
                category === "beverage" &&
                  drinkSugars === null &&
                  shelfStableFerment === undefined &&
                  isLiveFermentedDrink(product)
                  ? [
                      `Live fermented drink: brewed with live cultures, and the sugar feeds the ferment, leaving ${round2(product.nutriments.sugars100g ?? 0)}g per 100ml.`,
                    ]
                  : [],
              )
              .concat(
                category === "beverage" &&
                  drinkSugars === null &&
                  !isLiveFermentedDrink(product) &&
                  isCleanLiveSoda(product)
                  ? [
                      `Live or prebiotic soda: live cultures or prebiotic fibre, no artificial sweeteners or preservatives, and ${round2(product.nutriments.sugars100g ?? 0)}g of sugar per 100ml.`,
                    ]
                  : [],
              )
              .concat(
                drinkSugars !== null
                  ? [
                      `Sugary soft drink: ${round2(drinkSugars)}g of sugar per 100ml, about ${Math.round(drinkSugars * 3.3)}g in a 330ml can.`,
                    ]
                  : [],
              )
              .concat(
                buildReasons(
                  product,
                  nutrition.normalizedScore,
                  ingredients,
                  quality,
                  flagged,
                  sweeteners.length,
                )
                  .filter(
                    (reason) => !(culinaryPaste && reason.startsWith("Weak nutritional profile")),
                  )
                  .concat(
                    meatPreservatives.length > 0
                      ? [
                          `Processed meat with ${meatPreservatives.join(", ")}: sulphites, nitrites or phosphate binders common in industrial meat processing.`,
                        ]
                      : processedMeat
                        ? [
                            "Processed meat, so it is held below Excellent however much protein it has.",
                          ]
                        : [],
                  ),
              ),
    organic: product.organic,
  };
}
