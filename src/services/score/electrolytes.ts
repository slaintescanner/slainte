import type { Product } from "@/services/products/types";

/** A hydration formulation, not water or soda with a few minerals added. */
export function isElectrolyteProduct(product: Product): boolean {
  const identity = `${product.name} ${product.category ?? ""} ${(product.nutriments.categoryTags ?? []).join(" ")}`;
  const text = product.ingredientsText ?? "";
  const preparation = `${identity} ${product.nutriments.servingSize ?? ""}`;
  const purpose = /electrolyte|hydration/i.test(identity);
  const format = /powder|sticks?|sachets?|\bmix\b|\bdissolv|effervescent|tablets?|\d+\s*g\b.*water/i.test(preparation);
  const mineralGroups = [
    /sodium chloride|\bsalt\b|sodium citrate/i,
    /potassium (?:chloride|citrate|bicarbonate)/i,
    /magnesium (?:glycinate|bisglycinate|citrate|oxide|malate|sulphate|sulfate)/i,
  ].filter((pattern) => pattern.test(text)).length;
  const unrelated = /whey|protein powder|pre[- ]?workout|endurance fuel|rehydration|medicine|paracetamol/i.test(identity);
  return purpose && format && mineralGroups >= 2 && !unrelated;
}