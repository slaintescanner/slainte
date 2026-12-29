/**
 * The browser-safe half of the online label lookup: how a product's name becomes the key its
 * found label is kept under, and whether a label found online names the product that was asked for.
 */
import { nameWords } from "./shopNameMatch";

const UNITS = /^\s*(?:kg|g|ml|cl|l|oz|fl\s*oz|pads?|tablets?|capsules?|pieces?|pcs|count|packs?|x\b)/;
const COUNTED = /(?:pack|box|case|set|bundle)\s+of\s*$|\bx\s*$/;

/** Every number a name states, and those that are not a pack size or a count of packs. */
function numbers(name: string): { all: string[]; variant: string[] } {
  const text = name.toLowerCase();
  const all = new Set<string>();
  const variant = new Set<string>();
  for (const match of text.matchAll(/\d+(?:[.,]\d+)?/g)) {
    const at = match.index ?? 0;
    const value = String(Number(match[0].replace(",", ".")));
    all.add(value);
    if (!UNITS.test(text.slice(at + match[0].length)) && !COUNTED.test(text.slice(0, at))) variant.add(value);
  }
  return { all: [...all].sort(), variant: [...variant].sort() };
}

/** Pack quantities are not variants; SPF, IU strengths and version numbers are. */
function variantNumbers(name: string): string[] {
  return numbers(name).variant;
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
 * in what was asked too, or everything asked is in the found name. The lookup itself is told to refuse another variant, flavour or version.
 */
export function onlineLabelNames(asked: { name: string; brand: string }, found: { name: string; brand: string }): boolean {
  // A strength or version on one side must be stated on the other. A shop and a maker place the
  // pack count differently ("60 Tablets", "60 Chewable Tablets"), so it may sit on either side.
  const askedNumbers = numbers(asked.name);
  const foundNumbers = numbers(found.name);
  if (!askedNumbers.variant.every((n) => foundNumbers.all.includes(n))) return false;
  if (!foundNumbers.variant.every((n) => askedNumbers.all.includes(n))) return false;
  const a = new Set([...nameWords(asked.name), ...nameWords(asked.brand)]);
  // A page can give the seller with the brand ("Aldi, Bramwells"): one of them must be asked for.
  const brands = found.brand.split(/[,/|]/).map((part) => nameWords(part)).filter((words) => words.size > 0);
  const brand = brands.find((words) => [...words].every((word) => a.has(word)));
  if (a.size < 2 || !brand) return false;
  const foundWords = nameWords(found.name);
  // A maker also names its product at more length than a shop ("Effaclar Duo+M: Anti-Blemish
  // Corrective Gel Moisturiser" for a shop's "Effaclar Duo+M"): everything the shop said beyond
  // the brand is in the maker's name.
  const said = [...nameWords(asked.name)].filter((word) => !brand.has(word));
  if (said.length >= 2 && said.every((word) => foundWords.has(word))) return true;
  const rest = [...foundWords].filter((word) => !brand.has(word));
  return rest.length <= 1 || rest.filter((word) => a.has(word)).length >= Math.ceil(rest.length / 2);
}

/**
 * The brand a found label names, for a shop page that gave none: the one part of the found brand
 * ("Aldi, Bramwells") whose every word is in what was asked. Null when no part is, so a brand is
 * never put on a product the shop did not name it for.
 */
export function onlineLabelBrand(asked: { name: string; brand: string }, foundBrand: string): string | null {
  if (asked.brand.trim()) return asked.brand.trim();
  const a = new Set(nameWords(asked.name));
  for (const part of foundBrand.split(/[,/|]/)) {
    const words = nameWords(part);
    if (words.size > 0 && [...words].every((word) => a.has(word))) return part.replace(/[®™©]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
  }
  return null;
}

/**
 * The catalogue key of a product found online, which has no barcode yet: a "label-" key, read
 * from the catalogue only, built from the same words its label is kept under, so one product is
 * one row however a shop words it. The ending keeps two long names apart once shortened.
 */
export function onlineProductKey(name: string, brand: string): string | null {
  const key = onlineLabelKey(name, brand);
  if (!key) return null;
  const words = [...new Set([...nameWords(name), ...nameWords(brand)])].sort();
  const slug = [...words, ...variantNumbers(name)]
    .join("-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) hash = Math.imul(hash ^ key.charCodeAt(i), 0x01000193) >>> 0;
  return `label-web-${slug}-${hash.toString(36)}`;
}

const DAY = 86_400_000;

/**
 * Whether a kept answer still stands. A found label is kept for 180 days. A miss is kept for one
 * day only: the same search can find nothing once and the label the next time, so one empty
 * search must not leave a product unscored for weeks.
 */
export function onlineLabelFresh(found: boolean, checkedAt: string, now: number): boolean {
  const age = now - new Date(checkedAt).getTime();
  return Number.isFinite(age) && age < (found ? 180 : 1) * DAY;
}
