/**
 * The browser-safe half of the online label lookup: how a product's name becomes the key its
 * found label is kept under, and whether a label found online names the product that was asked for.
 */
import { nameWords } from "./shopNameMatch";

/** The key a label found online is kept under: the identifying words of the name and brand, in order. */
export function onlineLabelKey(name: string, brand: string): string | null {
  const words = [...new Set([...nameWords(name), ...nameWords(brand)])].sort();
  // One or two words name a kind of thing, not a product: nothing safe to look up.
  return words.length >= 2 ? words.join(" ").slice(0, 300) : null;
}

/**
 * True when the product a label was found for is the one asked about. A maker names its product
 * more briefly than a shop does ("Nutella Classic" for a shop's "Nutella Hazelnut Chocolate
 * Spread"), so the test is the brand plus the range: the found brand must be in what was asked,
 * and when the found name says more than one thing beyond the brand, at least half of it must be
 * in what was asked too. The lookup itself is told to refuse another variant, flavour or version.
 */
export function onlineLabelNames(asked: { name: string; brand: string }, found: { name: string; brand: string }): boolean {
  const a = new Set([...nameWords(asked.name), ...nameWords(asked.brand)]);
  const brand = nameWords(found.brand);
  if (a.size < 2 || brand.size === 0 || ![...brand].every((word) => a.has(word))) return false;
  const rest = [...nameWords(found.name)].filter((word) => !brand.has(word));
  return rest.length <= 1 || rest.filter((word) => a.has(word)).length >= Math.ceil(rest.length / 2);
}
