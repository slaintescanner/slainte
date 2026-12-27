import type { Product } from "@/services/products/types";

/** A hydration formulation, not water or soda with a few minerals added. */
export function isElectrolyteProduct(product: Product): boolean {
  const identity = `${product.name} ${product.category ?? ""} ${(product.nutriments.categoryTags ?? []).join(" ")}`;
  const text = product.ingredientsText ?? "";
  const preparation = `${identity} ${product.nutriments.servingSize ?? ""}`;
  const purpose = /electrolyte|hydration/i.test(identity);
  const namedFormat = /powder|sticks?|sachets?|\bmix\b|\bdissolv|effervescent|tablets?|\d+\s*g\b.*water/i.test(preparation);
  // A tub that only says "Electrolyte" still shows it is a dry mix: a scoop of a few grams and no water in the list.
  const scoop = /(\d+(?:[.,]\d+)?)\s*g\b/i.exec(product.nutriments.servingSize ?? "");
  const dryScoop = !!scoop && Number(scoop[1]!.replace(",", ".")) <= 30 && !/\bwater\b/i.test(text) && text.trim().length > 0;
  const format = namedFormat || dryScoop;
  const mineralGroups = [
    /sodium chloride|\bsalt\b|sodium citrate/i,
    /potassium (?:chloride|citrate|bicarbonate)/i,
    /magnesium (?:glycinate|bisglycinate|citrate|oxide|malate|sulphate|sulfate)/i,
  ].filter((pattern) => pattern.test(text)).length;
  const unrelated = /whey|protein powder|pre[- ]?workout|endurance fuel|rehydration|medicine|paracetamol/i.test(identity);
  return purpose && format && mineralGroups >= 2 && !unrelated;
}