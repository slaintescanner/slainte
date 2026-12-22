import type { Product } from "@/services/products/types";
import type { IndustrialIngredient } from "./industrialIngredients";
import { hasLiveCultures } from "./wholeFoodSignals";

/**
 * A live kefir or yogurt made with real fruit scores on its own numbers
 * instead of stopping at the industrial-ingredient ceiling, when the only
 * industrial items on its label are a plain starch and a natural flavouring.
 * Owner rule: it applies to products added or scanned from this moment, and
 * older catalogue rows keep their score until they are scanned again.
 */
export const LIVE_FRUIT_FERMENT_FROM = "2026-12-22T15:30:00Z";

/** Packs the owner reviewed when the rule was agreed, so they follow it at once. */
const REVIEWED = new Set(["label-glenisk-organic-peach-kefir-400g"]);

const DAIRY_FERMENT = /\bkefir\b|\byogh?urts?\b|\bskyr\b/i;
const MILK = /\bmilk\b/i;
const FRUIT =
  /\b(strawberr(?:y|ies)|raspberr(?:y|ies)|blueberr(?:y|ies)|blackberr(?:y|ies)|blackcurrants?|peach(?:es)?|mango(?:es)?|cherr(?:y|ies)|apricots?|bananas?|passion\s?fruit|rhubarb|apples?|pears?|plums?|lemons?|pineapple)\b/i;
const ALLOWED = new Set(["starch", "flavouring"]);
const ARTIFICIAL_FLAVOURING = /\b(?:artificial|nature[- ]identical)\s+flavou?rings?\b/i;
const FLAVOURING = /\bflavou?rings?\b/gi;
const NATURAL_FLAVOURING = /\bnatural\b[^,;()[\]]*\bflavou?rings?\b/gi;

function usesNewRule(product: Product): boolean {
  if (REVIEWED.has(product.barcode)) return true;
  const from = Date.parse(LIVE_FRUIT_FERMENT_FROM);
  return [product.createdAt, product.lastScannedAt].some((t) => !!t && Date.parse(t) >= from);
}

/** True when the industrial-ingredient ceiling should be skipped for this product. */
export function isLiveFruitFerment(
  product: Product,
  industrial: IndustrialIngredient[],
  sweetenerCount: number,
): boolean {
  if (industrial.length === 0 || sweetenerCount > 0 || !usesNewRule(product)) return false;
  if (!industrial.every((item) => ALLOWED.has(item.key))) return false;
  const label = product.ingredientsText ?? "";
  const shelf = [product.name, product.category ?? "", ...(product.nutriments.categoryTags ?? [])].join(" ");
  // A fruit named only in a flavouring is not fruit in the pot.
  const withoutFlavourings = label.replace(/[^,;()[\]]*\bflavou?rings?\b/gi, "");
  if (!DAIRY_FERMENT.test(shelf) || !MILK.test(label) || !FRUIT.test(withoutFlavourings)) return false;
  if (ARTIFICIAL_FLAVOURING.test(label)) return false;
  // Every flavouring named on the label has to be a natural one.
  if ((label.match(FLAVOURING) ?? []).length !== (label.match(NATURAL_FLAVOURING) ?? []).length) return false;
  return hasLiveCultures(product);
}
