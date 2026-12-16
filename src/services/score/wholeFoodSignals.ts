import { shelfStableFermentCeiling } from "./shelfStableFerments";
import type { Product } from "@/services/products/types";

/**
 * Whole-food signals read from the ingredient list. Browser safe.
 * Only fresh dairy fat changes the score (its saturated fat is scored at
 * DAIRY_FAT_SAT_SHARE); the other four explain and label, never score.
 */
export type WholeFoodSignal = "kitchen" | "liveCultures" | "dairyFat" | "sourdough" | "traditionalCure";

export const DAIRY_FAT_SAT_SHARE = 0.7;

function items(text: string): string[] {
  return text
    .replace(/\.$/, "")
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;]/)
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 1);
}

const INDUSTRIAL = /\b(e\s?\d{3,4}[a-z]?|emulsifiers?|stabilis(?:er|ers)|stabiliz(?:er|ers)|thickeners?|gums?|lecithin|modified|maltodextrin|dextrose|glucose|fructose|syrup|sweeteners?|flavourings?|flavorings?|aroma|colours?|colors?|preservatives?|acidity regulators?|raising agents?|isolate|hydroli[sz]ed|hydrogenated|palm|vegetable (?:oil|fat)s?|milk powder|whey|starch|antioxidants?|flour treatment|calcium propionate|yeast extract|phosphates?|nitrites?|nitrates?|liquid smoke|smoke flavou?r)\b/i;

/** Every ingredient is something you would find in a home kitchen. */
export function isKitchenIngredientsOnly(product: Product): boolean {
  const text = product.ingredientsText?.trim() ?? "";
  if (!text || (product.additives ?? []).length > 0) return false;
  const list = items(text);
  return list.length > 0 && list.length <= 12 && list.every((i) => !INDUSTRIAL.test(i));
}

const LIVE = /\blive (?:and active |active )?(?:cultures?|bacteria)\b|\bkefir (?:grains?|cultures?)\b|\bscoby\b|\blive yogh?urt\b|\bunpasteuri[sz]ed\b.*\b(?:sauerkraut|kimchi|kraut)\b|\b(?:raw|live) (?:sauerkraut|kimchi|kraut|kombucha)\b|\bkefir\b|\bL\.?\s*(?:acidophilus|casei|rhamnosus|plantarum)\b|\bbifidobacteri(?:um|a)\b/i;
const HEAT_KILLED = /\bheat[- ]treated after fermentation\b|\bpasteuri[sz]ed after\b/i;

/** Verified live cultures on the label or in the product name. */
export function hasLiveCultures(product: Product): boolean {
  const text = `${product.name} ${product.ingredientsText ?? ""}`;
  return LIVE.test(text) && !HEAT_KILLED.test(text);
}

const DAIRY_FAT = /\b(whole milk|milk|cream|double cream|butter|buttermilk|cr[eè]me fra[iî]che|yogh?urt)\b/i;
const NON_DAIRY_FAT = /\b(palm|coconut (?:oil|fat)|vegetable (?:oil|fat)s?|shea|hydrogenated|margarine|rapeseed|sunflower|soya oil|soybean oil|emulsifiers?|lecithin|e4(?:7[1-9]|8\d)|mono-? and diglycerides|cocoa butter|chocolate|nuts?|peanuts?)\b/i;

/** Fat comes from fresh milk, cream or butter only, with no vegetable fats or emulsifiers. */
export function isFreshDairyFat(product: Product): boolean {
  const text = product.ingredientsText?.trim() ?? "";
  if (!text) return false;
  const lead = items(text).slice(0, 3);
  return lead.some((i) => DAIRY_FAT.test(i)) && !NON_DAIRY_FAT.test(text);
}

/** Saturated fat used for nutrition points, after the fresh dairy fat weighting. */
export function effectiveSaturatedFat(product: Product): number | undefined {
  const sat = product.nutriments.saturatedFat100g;
  if (sat === undefined || !isFreshDairyFat(product)) return sat;
  return sat * DAIRY_FAT_SAT_SHARE;
}

const BREAD = /\b(sourdough|bread|loaf|boule|batch|bloomer|rye)\b/i;
const STARTER = /\b(sourdough (?:starter|culture)|levain|natural (?:leaven|starter)|starter culture|mother dough|sourdough)\b/i;
const BREAD_OK = /^(?:organic |stoneground |wholemeal |strong |white |rye |spelt |wheat |irish |unbleached )*(?:(?:wheat|rye|spelt|wholemeal|white|bread|strong|einkorn|emmer) )*(?:flour|water|salt|sea salt|sourdough(?: starter| culture)?|levain|natural (?:leaven|starter)|starter culture|mother dough|seeds?|sunflower seeds|pumpkin seeds|linseeds?|sesame seeds|oats|rolled oats|olive oil|honey|treacle|buttermilk)$/i;

/** Real slow-fermented sourdough: flour, water, salt and a starter, with no additives or commercial yeast. */
export function isRealSourdough(product: Product): boolean {
  const text = product.ingredientsText?.trim() ?? "";
  if (!text || (product.additives ?? []).length > 0) return false;
  if (!BREAD.test(`${product.name} ${product.category ?? ""}`)) return false;
  if (!STARTER.test(text) || /\byeast\b/i.test(text)) return false;
  return items(text).every((i) => BREAD_OK.test(i));
}

const CURED = /\b(smoked|cured|dry[- ]cured|oak[- ]smoked|beech[- ]smoked|kiln|gravadlax)\b/i;
const CURE_OK = /^(?:fresh |wild |organic |irish |atlantic )*(?:salmon|trout|mackerel|haddock|kipper|herring|cod|pork|pork belly|pork loin|beef|ham|duck|venison|fish|eel|sea salt|salt|sugar|brown sugar|demerara sugar|honey|pepper|black pepper|juniper|dill|oak smoke|beech smoke|wood smoke|smoke)$/i;

/** Traditionally smoked or cured: meat or fish, salt and real smoke, with no phosphates, nitrites or flavourings. */
export function isTraditionalCure(product: Product): boolean {
  const text = product.ingredientsText?.trim() ?? "";
  if (!text || (product.additives ?? []).length > 0) return false;
  if (!CURED.test(`${product.name} ${product.category ?? ""}`)) return false;
  const list = items(text);
  return list.length <= 8 && list.some((i) => /salt/.test(i)) && list.every((i) => CURE_OK.test(i));
}

export function wholeFoodSignals(product: Product): WholeFoodSignal[] {
  const out: WholeFoodSignal[] = [];
  if (isKitchenIngredientsOnly(product)) out.push("kitchen");
  if (hasLiveCultures(product) && shelfStableFermentCeiling(product.barcode) === undefined) out.push("liveCultures");
  if (isFreshDairyFat(product)) out.push("dairyFat");
  if (isRealSourdough(product)) out.push("sourdough");
  if (isTraditionalCure(product)) out.push("traditionalCure");
  return out;
}

/** Explanation lines, strongest first. */
export function wholeFoodReasons(product: Product): string[] {
  const s = wholeFoodSignals(product);
  const lines: string[] = [];
  if (s.includes("kitchen")) lines.push("Kitchen ingredients only: every ingredient is something you could buy and cook with yourself.");
  if (s.includes("liveCultures")) lines.push("Live cultures: a real ferment, so its natural sugars and salt sit in a living food rather than a sweetened or salted mix.");
  if (s.includes("dairyFat")) lines.push("Fresh dairy fat: the fat comes from milk, cream or butter, not palm or vegetable fat, so saturated fat counts for less here.");
  if (s.includes("sourdough")) lines.push("Real sourdough: flour, water, salt and a starter given time to ferment, with no commercial yeast or dough improvers.");
  if (s.includes("traditionalCure")) lines.push("Traditional cure: salt and real smoke only, no phosphates, nitrites or smoke flavouring. Still salty, so mind the portion.");
  return lines;
}

/** Short tags for the What's inside rows. Display only. */
export function wholeFoodRowNotes(product: Product): Partial<Record<"saturatedFat" | "salt" | "sugars", string>> {
  const s = wholeFoodSignals(product);
  const notes: Partial<Record<"saturatedFat" | "salt" | "sugars", string>> = {};
  if (s.includes("dairyFat")) notes.saturatedFat = "Dairy fat";
  if (s.includes("traditionalCure")) notes.salt = "Traditional cure";
  if (s.includes("liveCultures")) notes.sugars = "Live ferment";
  return notes;
}
