import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import type { CosmeticIngredientEntry } from "./cosmeticIngredients";

/**
 * The sentence under a personal care or household score: why the score is what it
 * is, in everyday words. It opens on the plain-named ingredients that lead the list, then
 * names flagged ingredients by what they are for (added scent, a preservative), never by their
 * label names, which sit in the list below. No sign-off line: the owner wants facts, not filler.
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

function phrase(kind: Kind, count: number): string {
  const many = count > 1;
  if (kind === "scent") return "added scent";
  if (kind === "preservative") return many ? "preservatives" : "a preservative";
  if (kind === "colour") return "added colour";
  if (kind === "sun") return many ? "sun filters" : "a sun filter";
  if (kind === "cleanser") return many ? "strong cleansers" : "a strong cleanser";
  return many ? `${NUMBER_WORDS[count] ?? count} other ingredients` : "one other ingredient";
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

/** What a set of flagged ingredients is, in plain words, in label order with "other" last. */
function reasons(entries: CosmeticIngredientEntry[], skip = new Set<Kind>()): { text: string; kinds: Set<Kind> } {
  const counts = new Map<Kind, number>();
  for (const entry of entries) {
    const kind = kindOf(entry);
    if (!skip.has(kind)) counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  const order = [...counts.keys()].sort((a, b) => Number(a === "other") - Number(b === "other"));
  return { text: joinList(order.map((kind) => phrase(kind, counts.get(kind) ?? 1))), kinds: new Set(order) };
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
    return `${top ? `${top}, but ${cost}` : cap(cost)}.${rest.text ? ` ${cap(rest.text)} ${plural(rest.text) ? "take" : "takes"} a few more.` : ""}`;
  }
  if (moderate.length > 0) {
    const why = reasons(moderate);
    const takes = plural(why.text) ? "take" : "takes";
    const loss = result.score < 50 ? `${takes} most of its points` : result.score >= 75 ? `${takes} a few points off` : `${takes} the shine off`;
    return top ? `${top}, then ${why.text} ${loss}.` : `${cap(why.text)} ${loss}.`;
  }
  const scented = items.some((item) => kindOf(item) === "scent");
  const clean = scented ? top : top ? `${top}, with no added scent` : "No added scent";
  const low = items.filter((item) => item.known && item.concern === "low").length;
  if (low > 0) {
    const minor = `${cap(low === 1 ? "one minor ingredient trims" : `${NUMBER_WORDS[low] ?? low} minor ingredients trim`)} a few points`;
    return `${clean ? `${clean}. ` : ""}${minor}.`;
  }
  return clean ? `${clean}. Nothing is marked down.` : "Nothing is marked down in the ingredients.";
}
