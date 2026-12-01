import type { Product } from "@/services/products/types";
import { makerProfile } from "@/services/products/makerProfiles";
import { isIrishProduct } from "@/services/products/irish";

/** Only recognisable leading, top-level label ingredients enter the hook. */
export function energyHookFacts(product: Product) {
  const text = [product.name, product.category, ...(product.nutriments.categoryTags ?? [])].join(" ");
  if (!/\b(?:energy|boost|sport|isotonic|recovery)\b/i.test(text)) return null;
  const ingredients: string[] = [];
  let depth = 0;
  let start = 0;
  const label = product.ingredientsText ?? "";
  const parts: string[] = [];
  for (let index = 0; index <= label.length; index++) {
    const char = label[index];
    if (char === "(") depth++;
    if (char === ")") depth = Math.max(0, depth - 1);
    if (index === label.length || ((char === "," || char === ";") && depth === 0)) {
      parts.push(label.slice(start, index).trim());
      start = index + 1;
    }
  }
  const recognised: [RegExp, string][] = [
    [/^(?:wholegrain |rolled |gluten.free )?oats\b/i, "oats"],
    [/^peanut butter\b/i, "peanut butter"],
    [/^(?:roasted (?:salted )?)?peanuts\b/i, "peanuts"],
    [/^dates\b/i, "dates"],
    [/^honey\b/i, "honey"],
    [/^(?:\d+%\s*)?dark chocolate\b/i, "dark chocolate"],
    [/^(?:glucose|rice|agave|corn) syrup\b/i, "syrup"],
    [/^sugar\b/i, "sugar"],
  ];
  for (const part of parts.slice(0, 3)) {
    const match = recognised.find(([pattern]) => pattern.test(part));
    if (!match) break;
    if (!ingredients.includes(match[1])) ingredients.push(match[1]);
  }
  const maker = makerProfile(product.brand);
  return { ingredients, origin: maker?.origin ?? (isIrishProduct(product) ? "an Irish brand" : null) };
}

export function energyHook(product: Product): string | null {
  const facts = energyHookFacts(product);
  if (!facts) return null;
  const list = facts.ingredients;
  if (list.length < 2) {
    // Missing labels can still use confirmed maker identity, never an invented recipe.
    return facts.origin && /\benergy balls\b/i.test(product.name)
      ? `Energy balls from ${facts.origin}.`
      : null;
  }
  const joined = list.length === 2 ? list.join(" and ") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
  const sentence = `${joined}${facts.origin ? ` from ${facts.origin}` : " in this recipe"}.`;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}