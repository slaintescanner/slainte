import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import type { CosmeticIngredientEntry } from "./cosmeticIngredients";

/**
 * The line under a personal care or household score. It says whether the product is a good or
 * a bad pick, then why: what it loses points for, named by what the ingredient is for in words
 * anyone knows (added scent, an ingredient that keeps it from going off), and what that does to
 * skin. It never lists what the product is made of, never uses label or trade words such as
 * "preservative", never names Sláinte or regulators, and has no sign-off line: the owner wants
 * a verdict and its reason, nothing else.
 * Display only; never claims results or suitability for a skin type.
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
  if (kind === "preservative") return many ? "ingredients that keep it from going off" : "an ingredient that keeps it from going off";
  if (kind === "colour") return "added dye";
  if (kind === "sun") return many ? "sunscreen chemicals" : "a sunscreen chemical";
  if (kind === "cleanser") return many ? "harsh cleansers" : "a harsh cleanser";
  return many ? `${NUMBER_WORDS[count] ?? count} other ingredients` : "one other ingredient";
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

type Reasons = { text: string; kinds: Kind[]; counts: Map<Kind, number> };

/** What a set of flagged ingredients is, in plain words, costliest first with "other" last. */
function reasons(entries: CosmeticIngredientEntry[]): Reasons {
  const counts = new Map<Kind, number>();
  for (const entry of entries) {
    const kind = kindOf(entry);
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  const kinds = [...counts.keys()].sort((a, b) => Number(a === "other") - Number(b === "other"));
  return { text: joinList(kinds.map((kind) => phrase(kind, counts.get(kind) ?? 1))), kinds, counts };
}

/** Kinds that are marked down for what they can do to skin on contact. */
const IRRITANTS: ReadonlySet<Kind> = new Set(["scent", "preservative", "colour", "cleanser"]);

/** What one kind does, finishing "..., which". */
function effect(kind: Kind, many: boolean): string {
  if (kind === "scent") return "is one of the most common causes of skin allergy";
  if (kind === "preservative") return "can irritate skin";
  if (kind === "colour") return "does nothing for skin and can irritate it";
  if (kind === "cleanser") return "can dry skin out";
  if (kind === "sun") return many ? "are still being checked for safety" : "is still being checked for safety";
  return "";
}

/** The same, as a sentence of its own, for a list that mixes kinds. */
const ALONE: Partial<Record<Kind, string>> = {
  scent: "Scent is one of the most common causes of skin allergy.",
  preservative: "Ingredients that keep a product from going off can irritate skin.",
  colour: "Dye does nothing for skin and can irritate it.",
  cleanser: "Harsh cleansers can dry skin out.",
  sun: "Some sunscreen chemicals are still being checked for safety.",
};

/** Why the named kinds cost points: joined on for one kind, a sentence after for several. */
function why(found: Reasons): string {
  const [first, ...others] = found.kinds;
  if (!first) return ".";
  if (others.length === 0) {
    const text = effect(first, (found.counts.get(first) ?? 1) > 1);
    return text ? `, which ${text}.` : ".";
  }
  if (found.kinds.every((kind) => IRRITANTS.has(kind))) {
    return `. ${found.kinds.length === 2 ? "Both" : `All ${NUMBER_WORDS[found.kinds.length] ?? found.kinds.length}`} can irritate skin.`;
  }
  for (const kind of found.kinds) {
    const text = ALONE[kind];
    if (text) return `. ${text}`;
  }
  return ".";
}

/** Whether it is a good or a bad pick, in two or three words, matching the score's colour. */
function verdict(score: number): string {
  if (score >= 75) return "Very good.";
  if (score >= 65) return "Good overall.";
  if (score >= 50) return "Mostly fine.";
  if (score >= 25) return "Not great.";
  return "One to skip.";
}

/** "no added scent or dye": what a product leaves out that usually costs points. */
function leftOut(items: CosmeticIngredientEntry[]): string {
  const kinds = new Set(items.map(kindOf));
  const missing = [kinds.has("scent") ? "" : "scent", kinds.has("colour") ? "" : "dye"].filter(Boolean);
  return missing.length > 0 ? `no added ${missing.join(" or ")}` : "";
}

export function plainCosmeticSummary(_product: Product, result: CosmeticScoreResult): string | null {
  const items = result.ingredients;
  if (items.length === 0) return null;
  const score = result.score;
  const marked = [
    ...items.filter((item) => item.known && item.concern === "high"),
    ...items.filter((item) => item.known && item.concern === "moderate"),
  ];
  if (marked.length > 0) {
    const found = reasons(marked);
    const loses = score < 50 ? "loses most of its points for" : score >= 75 ? "only loses a few points for" : "loses points for";
    return `${verdict(score)} It ${loses} ${found.text}${why(found)}`;
  }
  const free = leftOut(items);
  const low = items.filter((item) => item.known && item.concern === "low");
  if (low.length > 0) {
    const clean = free ? `Nothing serious is marked down, and there is ${free}.` : "Nothing serious is marked down.";
    return `${verdict(score)} ${clean} It only drops a few points for ${low.length === 1 ? "one minor ingredient" : `${NUMBER_WORDS[low.length] ?? low.length} minor ingredients`}.`;
  }
  // Nothing marked down: say what earns the score, which is what the product leaves out.
  const opener = score >= 95 ? "As clean as it gets." : verdict(score);
  return `${opener} Nothing in it is marked down${free ? `, and there is ${free}` : ""}.`;
}
