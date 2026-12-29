/**
 * The browser-safe half of the online label lookup: how a product's name becomes the key its
 * found label is kept under, and whether a label found online names the product that was asked for.
 */
import { nameWords } from "./shopNameMatch";

/** Pack quantities are not variants; SPF, IU strengths and version numbers are. */
function variantNumbers(name: string): string[] {
  const numbers = [...name.toLowerCase().matchAll(/\d+(?:[.,]\d+)?/g)].filter((match) => {
    const after = name.slice((match.index ?? 0) + match[0].length).toLowerCase();
    return !/^\s*(?:kg|g|ml|cl|l|oz|fl\s*oz|pads?|tablets?|capsules?|pieces?|pcs|count|packs?)\b/.test(after);
  }).map((match) => String(Number(match[0].replace(",", "."))));
  return [...new Set(numbers)].sort();
}

/** The key a label found online is kept under: the identifying words of the name and brand, in order. */
export function onlineLabelKey(name: string, brand: string): string | null {
  const words = [...new Set([...nameWords(name), ...nameWords(brand)])].sort();
  // One or two words name a kind of thing, not a product: nothing safe to look up.
  // Versioning also prevents reuse of labels kept under the old number-blind keys.
  return words.length >= 2 ? `v2:${JSON.stringify([words, variantNumbers(name)])}` : null;
}

/**
 * True when the product a label was found for is the one asked about. A maker names its product
 * more briefly than a shop does ("Nutella Classic" for a shop's "Nutella Hazelnut Chocolate
 * Spread"), so the test is the brand plus the range: the found brand must be in what was asked,
 * and when the found name says more than one thing beyond the brand, at least half of it must be
 * in what was asked too. The lookup itself is told to refuse another variant, flavour or version.
 */
export function onlineLabelNames(asked: { name: string; brand: string }, found: { name: string; brand: string }): boolean {
  const askedNumbers = variantNumbers(asked.name);
  const foundNumbers = variantNumbers(found.name);
  if (JSON.stringify(askedNumbers) !== JSON.stringify(foundNumbers)) return false;
  const a = new Set([...nameWords(asked.name), ...nameWords(asked.brand)]);
  const brand = nameWords(found.brand);
  if (a.size < 2 || brand.size === 0 || ![...brand].every((word) => a.has(word))) return false;
  const rest = [...nameWords(found.name)].filter((word) => !brand.has(word));
  return rest.length <= 1 || rest.filter((word) => a.has(word)).length >= Math.ceil(rest.length / 2);
}
