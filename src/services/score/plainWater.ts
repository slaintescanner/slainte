import type { Product } from "@/services/products/types";

/** Points a plain water gives up for coming in a plastic bottle. */
export const PLASTIC_BOTTLE_DROP = 9;

const WATER_NAME =
  /\b(?:still|sparkling|spring|mineral|drinking|carbonated|table|bottled)\b[^,]*\bwater\b|\bwater\b[^,]*\b(?:still|sparkling)\b/i;
/** Anything that makes it more than water, or not a drink at all. */
const NOT_PLAIN =
  /flavou?r|\bhint\b|infus|lemon|lime|orange|berr(?:y|ies)|apple|peach|mango|cherry|grape|melon|cucumber|mint|ginger|elderflower|fruit|juice|coconut|\btonic\b|\bsoda\b|vitamin|protein|electrolyte|isotonic|energy|caffeine|kefir|kombucha|\brose\b|micellar|biscuit|cracker|chestnut|\bice\b|\bbaby\b|gripe|distilled|deioni[sz]ed|\bin\b[^,]*\bwater\b|\bwith\b|&|\+|\bzero\b|sugar|sweet/i;
const WATER_PART =
  /^(?:(?:natural|naturally|still|sparkling|spring|carbonated|mineral|irish|pure|source|filtered|purified|drinking)\s+)*water$|^carbon dioxide$|^e\s?290$/i;
const GLASS = /\bglass\b/i;

/**
 * Plain bottled water, still or sparkling: the name says so, nothing but water and
 * its fizz is listed, and no sugar or energy is declared. It needs no nutrition
 * panel, because the law asks for none.
 */
export function isPlainWater(
  product: Pick<Product, "name" | "ingredientsText" | "nutriments" | "additives">,
): boolean {
  const name = (product.name ?? "").trim();
  if (!WATER_NAME.test(name) || NOT_PLAIN.test(name)) return false;
  const n = product.nutriments;
  if ((n.sugars100g ?? 0) > 0 || (n.energyKcal100g ?? 0) > 1) return false;
  if (product.additives.some((tag) => !/e\s?290$/i.test(tag.trim()))) return false;
  const parts = (product.ingredientsText ?? "")
    .replace(/\([^)]*\)/g, " ")
    .split(/[,;.]/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return parts.every((part) => WATER_PART.test(part));
}

/** Water itself is a full 100; the plastic bottle takes 9, a glass one takes nothing. */
export function plainWaterScore(product: Pick<Product, "name">): number {
  return GLASS.test(product.name ?? "") ? 100 : 100 - PLASTIC_BOTTLE_DROP;
}

export function plainWaterReasons(product: Pick<Product, "name">): string[] {
  return GLASS.test(product.name ?? "")
    ? [
        "Plain water: nothing added, no sugar and no sweeteners.",
        "Sold in glass, so nothing comes off for the bottle.",
      ]
    : [
        "Plain water: nothing added, no sugar and no sweeteners.",
        `${PLASTIC_BOTTLE_DROP} points come off for the plastic bottle.`,
      ];
}
