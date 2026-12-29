import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import type { CosmeticIngredientEntry } from "./cosmeticIngredients";

/**
 * The sentence under a personal care or household score: why the score is what it
 * is, in everyday words. It opens on the plain-named ingredients that lead the list, then
 * names flagged ingredients by what they are for (added scent, a preservative), never by their
 * label names, which sit in the list below, and says why that kind of ingredient is marked down.
 * A product with nothing marked down says what it leaves out, since that is what earned the score.
 * No sign-off line: the owner wants facts, not filler.
 * Display only; never claims results, safety or suitability for a skin type.
 */
type Kind = "scent" | "preservative" | "colour" | "sun" | "cleanser" | "other";

function kindOf(entry: CosmeticIngredientEntry): Kind {
  const text = `${entry.role ?? ""} ${entry.group ?? ""} ${entry.displayName}`.toLowerCase();
  if (/scent|fragrance|perfume|parfum|aroma/.test(text)) return "scent";
  if (/preserv|going off|antioxidant/.test(text)) return "preservative";
  if (/colou?r|dye/.test(text)) return "colour";
  if (/\buv\b|sun/.test(text)) return "sun";
  if (/cleans|foam|surfactant|lifts dirt/.test(text)) return "cleanser";
  return "other";
}

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

function phrase(kind: Kind, count: number, minor = false): string {
  const many = count > 1;
  if (kind === "scent") return "added scent";
  if (kind === "preservative") return many ? "preservatives" : "a preservative";
  if (kind === "colour") return "added colour";
  if (kind === "sun") return many ? "sun filters" : "a sun filter";
  if (kind === "cleanser") return many ? "strong cleansers" : "a strong cleanser";
  const word = minor ? "minor" : "other";
  return many ? `${NUMBER_WORDS[count] ?? count} ${word} ingredients` : `one ${word} ingredient`;
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** What a set of flagged ingredients is, in plain words, in label order with "other" last. */
function reasons(entries: CosmeticIngredientEntry[], skip = new Set<Kind>(), minor = false): { text: string; kinds: Set<Kind> } {
  const counts = new Map<Kind, number>();
  for (const entry of entries) {
    const kind = kindOf(entry);
    if (!skip.has(kind)) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  const order = [...counts.keys()].sort((a, b) => Number(a === "other") - Number(b === "other"));
  return { text: joinList(order.map((kind) => phrase(kind, counts.get(kind) ?? 1, minor))), kinds: new Set(order) };
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Label names most people know by another word. Anything not here and not plain is left unnamed. */
const EVERYDAY: [RegExp, string][] = [
  [/^glycerine?$/, "glycerin"],
  [/^niacinamide$/, "niacinamide"],
  [/^(sodium hyaluronate|hyaluronic acid)$/, "hyaluronic acid"],
  [/^(panthenol|d-panthenol)$/, "vitamin B5"],
  [/^(tocopherol|tocopheryl acetate)$/, "vitamin E"],
  [/^(ascorbic acid|sodium ascorbyl phosphate)$/, "vitamin C"],
  [/^(cera alba|beeswax)$/, "beeswax"],
  [/^(sodium chloride|sea salt|maris sal)$/, "salt"],
  [/^(petrolatum|paraffinum liquidum|mineral oil)$/, "mineral oil"],
  [/^(kaolin|bentonite)$/, "clay"],
  [/^(mel|honey)$/, "honey"],
  [/^(shea butter|cocoa butter|coconut oil|olive oil|jojoba oil|argan oil|almond oil|sunflower oil|aloe vera|squalane|lanolin|urea|caffeine|retinol|zinc oxide|salicylic acid|lactic acid|glycolic acid|ceramides?)$/, "$&"],
];

/** Plants by the name people use. The label gives the Latin one. */
const PLANTS: [string, string][] = [
  ["oryza sativa", "rice"],
  ["butyrospermum parkii", "shea"],
  ["cocos nucifera", "coconut"],
  ["aloe barbadensis", "aloe vera"],
  ["olea europaea", "olive"],
  ["helianthus annuus", "sunflower"],
  ["prunus amygdalus dulcis", "almond"],
  ["simmondsia chinensis", "jojoba"],
  ["argania spinosa", "argan"],
  ["avena sativa", "oat"],
  ["camellia sinensis", "green tea"],
  ["centella asiatica", "centella"],
  ["theobroma cacao", "cocoa"],
  ["chamomilla recutita", "chamomile"],
  ["hamamelis virginiana", "witch hazel"],
  ["ricinus communis", "castor"],
  ["persea gratissima", "avocado"],
  ["glycine soja", "soya"],
];

/** "Oryza Sativa Extract" is "rice extract", "Aloe Barbadensis Leaf Juice" is "aloe vera". */
function plant(plain: string): string | null {
  const found = PLANTS.find(([latin]) => plain.startsWith(latin));
  if (!found) return null;
  const kind = /\b(extract|oil|butter|water|milk)\b/.exec(plain)?.[1];
  return kind && found[1] !== "aloe vera" ? `${found[1]} ${kind}` : found[1];
}

function everyday(item: CosmeticIngredientEntry): string | null {
  const plain = item.displayName.trim().toLowerCase().replace(/\s+/g, " ");
  for (const [pattern, word] of EVERYDAY) if (pattern.test(plain)) return plain.replace(pattern, word);
  return plant(plain);
}

/**
 * Up to two unflagged ingredients from the top of the list, in everyday words, so the line says
 * what the product is mostly made of. Water and chemical names are left out.
 */
function leads(items: CosmeticIngredientEntry[]): string[] {
  const out: string[] = [];
  for (const item of items.slice(0, 8)) {
    if (!item.known || item.concern !== "none") continue;
    const word = everyday(item);
    if (word && !out.includes(word)) out.push(word);
    if (out.length === 2) break;
  }
  return out;
}

/** "Added scent takes", "preservatives take". */
const plural = (text: string) => text.includes(" and ") || text.endsWith("s");

/** "Glycerin and shea butter lead the list", or nothing when the top of the list has no plain name. */
function opening(items: CosmeticIngredientEntry[]): string {
  const top = leads(items);
  if (top.length === 0) return "";
  return `${cap(joinList(top))} ${top.length === 1 ? "leads" : "lead"} the list`;
}

/**
 * Why Sláinte marks a kind of ingredient down, in one plain sentence. This is the value in the
 * line: a shopper learns what the mark is for, not only that points were lost.
 */
const WHY: Partial<Record<Kind, string>> = {
  scent: "Scent is marked down because it is among the most common causes of skin allergy.",
  preservative: "Sláinte marks down preservatives that EU rules cap or that are known to irritate skin.",
  colour: "Colour is marked down because it does nothing for skin and some dyes can irritate.",
  sun: "Some sun filters are marked down while their safety is still under review.",
  cleanser: "Strong cleansers are marked down because they can dry out and irritate skin.",
};

/** The reason for the first kind named, which is the one that cost the most. */
function why(kinds: Set<Kind>): string {
  for (const kind of kinds) {
    const text = WHY[kind];
    if (text) return ` ${text}`;
  }
  return "";
}

/** "no added scent or colour": what a product leaves out that usually costs points. */
function leftOut(items: CosmeticIngredientEntry[]): string {
  const kinds = new Set(items.map(kindOf));
  const missing = [kinds.has("scent") ? "" : "scent", kinds.has("colour") ? "" : "colour"].filter(Boolean);
  return missing.length > 0 ? `no added ${missing.join(" or ")}` : "";
}

export function plainCosmeticSummary(_product: Product, result: CosmeticScoreResult): string | null {
  const items = result.ingredients;
  if (items.length === 0) return null;
  const high = items.filter((item) => item.known && item.concern === "high");
  const moderate = items.filter((item) => item.known && item.concern === "moderate");
  const top = opening(items);
  if (high.length > 0) {
    const main = reasons(high);
    const rest = reasons(moderate, main.kinds);
    const cost = `${main.text} ${plural(main.text) ? "cost" : "costs"} it most of its points`;
    const more = rest.text ? ` ${cap(rest.text)} ${plural(rest.text) ? "take" : "takes"} a few more.` : "";
    return `${top ? `${top}, but ${cost}` : cap(cost)}.${more}${why(main.kinds)}`;
  }
  if (moderate.length > 0) {
    const reason = reasons(moderate);
    const takes = plural(reason.text) ? "take" : "takes";
    const loss = result.score < 50 ? `${takes} most of its points` : result.score >= 75 ? `${takes} a few points off` : `${takes} the shine off`;
    return `${top ? `${top}, then ${reason.text} ${loss}` : `${cap(reason.text)} ${loss}`}.${why(reason.kinds)}`;
  }
  const free = leftOut(items);
  const low = items.filter((item) => item.known && item.concern === "low");
  if (low.length > 0) {
    const clean = top ? `${top}${free ? `, with ${free}` : ""}. ` : free ? `${cap(free)}. ` : "";
    const marks = reasons(low, undefined, true);
    const small = low.length === 1 ? "carries a small mark, which trims" : "carry a small mark each, which trims";
    return `${clean}${cap(marks.text)} ${small} a few points.`;
  }
  // Nothing marked down: say what earns the score, which is what the product leaves out.
  const count = items.length;
  const all =
    result.unratedCount === 0 && count >= 3
      ? `none of its ${count} ingredients is marked down`
      : "nothing in it is marked down";
  if (!free) return `${top ? `${top}. ` : ""}${cap(all)}.`;
  return top ? `${top}. There is ${free}, and ${all}.` : `${cap(free)}, and ${all}.`;
}
