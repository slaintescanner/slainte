// Matching a shop page to a product by its name alone, for pages that print no label Sláinte can
// read. A name is weaker evidence than a label, so the match is strict: the page and the product
// must name the same thing word for word once pack sizes and filler words are set aside, and the
// product must carry a brand that is on the page: a record with no brand could be anyone's. A flavour, a "light" or a "no added sugar" on one side only
// is a different product and never matches.

const FILLER = new Set([
  "the",
  "and",
  "with",
  "of",
  "in",
  "a",
  "an",
  "for",
  "by",
  "from",
  "per",
  "pack",
  "pk",
  "x",
  "approx",
  "each",
  "new",
]);
// Words a shop adds to say how a snack is packed or what shelf it is on. They are on one side
// only ("Sharing Bag Crisps" on the shop page, nothing on the pack record) and name no product.
const SHELF = new Set(["sharing", "share", "sharer", "grab", "multipack", "crisp", "snack", "flavour", "flavoured", "flavor", "flavored"]);
const UNIT =
  /^(?:g|kg|ml|l|cl|ltr|litre|liter|oz|lb|piece|pc|pcs|slice|serving|sachet|capsule|tablet|bag|roll)$/;
const SIZE =
  /^\d+(?:\.\d+)?(?:g|kg|ml|l|cl|ltr|litre|liter|oz|lb|pk|pack|s|x\d+(?:g|ml|l|cl|kg)?)?$/;

function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\bchil(?:i|lie)\b/g, "chilli");
}

const stem = (word: string) =>
  word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;

/** The words that identify a product in a name: no pack size, no filler, plurals folded. */
export function nameWords(text: string): Set<string> {
  const out = new Set<string>();
  for (const raw of fold(text).split(/[^a-z0-9.%]+/)) {
    const word = raw.replace(/^\.+|\.+$/g, "");
    if (!word || FILLER.has(word) || SIZE.test(word)) continue;
    const stemmed = stem(word);
    if (UNIT.test(stemmed) || SHELF.has(stemmed)) continue;
    out.add(stemmed);
  }
  return out;
}

/** True for a word that says how a product is packed or shelved, not which product it is. */
export function isShelfWord(word: string): boolean {
  const w = stem(fold(word));
  return SHELF.has(w) || UNIT.test(w);
}

/** The pack size a name states, in grams or millilitres, or null. */
export function packSize(text: string): number | null {
  const found = /(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|ltr|litres?|liters?|l)\b/.exec(fold(text));
  if (!found) return null;
  const amount = Number(found[1]);
  const unit = found[2] ?? "";
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (unit === "kg" || unit === "l" || unit === "ltr" || unit.startsWith("lit"))
    return amount * 1000;
  if (unit === "cl") return amount * 10;
  return amount;
}

export type NamedProduct = { name: string; brand?: string | null | undefined };

/** True when the page and the product name the same product. */
export function sameNamedProduct(page: NamedProduct, product: NamedProduct): boolean {
  const pageName = nameWords(page.name);
  const pageAll = new Set([...pageName, ...nameWords(page.brand ?? "")]);
  const productName = nameWords(product.name);
  const productBrand = nameWords(product.brand ?? "");
  const productAll = new Set([...productName, ...productBrand]);
  // One word ("Milk", "Butter") names a kind of food, not a product.
  if (pageName.size < 2 || productName.size === 0 || productBrand.size === 0) return false;
  for (const word of pageName) if (!productAll.has(word)) return false;
  for (const word of productName) if (!pageAll.has(word)) return false;
  for (const word of productBrand) if (!pageAll.has(word)) return false;
  return true;
}

/** Plain words to search a catalogue with, longest first: the most telling ones. */
export function searchWords(page: NamedProduct, limit = 4): string[] {
  const words = new Set<string>();
  for (const raw of `${page.brand ?? ""} ${page.name}`.toLowerCase().split(/[^a-z]+/)) {
    if (raw.length < 4 || FILLER.has(raw) || UNIT.test(stem(raw)) || SHELF.has(stem(raw))) continue;
    words.add(stem(raw));
  }
  return [...words].sort((a, b) => b.length - a.length || a.localeCompare(b)).slice(0, limit);
}

/** A barcode from the Irish and British ranges, where these shops' packs come from. */
const local = (barcode: string | undefined) => /^(?:50|539)\d{11}$/.test(barcode ?? "");

/**
 * The one product to take from several that share the page's name. They are usually the same
 * product in different pack sizes or from different countries: fine when they score the same,
 * otherwise the pack size the page states and then an Irish or British barcode can settle it.
 * No clear answer means no match.
 */
export function pickNamed<T extends { name: string; score: number; barcode?: string }>(
  pageName: string,
  matches: T[],
): T | null {
  const agreed = (list: T[]) => list.every((m) => m.score === list[0]?.score);
  let left = matches;
  if (left.length === 0) return null;
  if (agreed(left)) return left[0] ?? null;
  const size = packSize(pageName);
  const sized = size === null ? [] : left.filter((m) => packSize(m.name) === size);
  if (sized.length > 0) left = sized;
  if (agreed(left)) return left[0] ?? null;
  const near = left.filter((m) => local(m.barcode));
  return near.length > 0 && agreed(near) ? (near[0] ?? null) : null;
}

/** How alike two names are, 0 to 1: shared identifying words over all of them. */
export function nameLikeness(page: NamedProduct, product: NamedProduct): number {
  const a = new Set([...nameWords(page.name), ...nameWords(page.brand ?? "")]);
  const b = new Set([...nameWords(product.name), ...nameWords(product.brand ?? "")]);
  let shared = 0;
  for (const word of a) if (b.has(word)) shared += 1;
  const all = a.size + b.size - shared;
  return all === 0 ? 0 : shared / all;
}
