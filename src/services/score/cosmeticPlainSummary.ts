import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import type { CosmeticIngredientEntry } from "./cosmeticIngredients";

/**
 * The sentence under a personal care or household score: why the score is what it
 * is, in everyday words. Flagged ingredients are named by what they are for (added
 * scent, a preservative), never by their label names, which sit in the list below.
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

export function plainCosmeticSummary(_product: Product, result: CosmeticScoreResult): string | null {
  const items = result.ingredients;
  if (items.length === 0) return null;
  const high = items.filter((item) => item.known && item.concern === "high");
  const moderate = items.filter((item) => item.known && item.concern === "moderate");
  if (high.length > 0) {
    const main = reasons(high);
    const rest = reasons(moderate, main.kinds);
    return `It loses most of its points for ${main.text}.${rest.text ? ` It loses a few more for ${rest.text}.` : ""}`;
  }
  if (moderate.length > 0)
    return `It loses ${result.score < 50 ? "most of its points" : result.score >= 75 ? "a few points" : "points"} for ${reasons(moderate).text}.`;
  const low = items.filter((item) => item.known && item.concern === "low").length;
  if (low > 0)
    return `Nothing big is marked down. It loses a few points for ${
      low === 1 ? "one minor ingredient" : `${NUMBER_WORDS[low] ?? low} minor ingredients`
    }.`;
  return "We found nothing to mark down in the ingredients.";
}
