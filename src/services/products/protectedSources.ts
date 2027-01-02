import type { Product } from "./types";

/**
 * Sources a person or the owner checked against the real pack. A refresh from
 * an open database never replaces these, and a photographed label promotes an
 * externally sourced row into this set so its pack details survive.
 */
const PROTECTED_SOURCES = new Set([
  "community",
  "label_photo",
  "brand_published",
  "manual",
  "manufacturer_label",
  "label_verified",
]);

export function isProtectedSource(source: string | null | undefined): boolean {
  return typeof source === "string" && PROTECTED_SOURCES.has(source);
}

/** The source a row takes after someone saves a label photo for it. */
export function sourceAfterLabelPhoto(existing: string | null | undefined): string {
  if (existing && existing !== "community" && isProtectedSource(existing)) return existing;
  return "label_photo";
}

export const PANEL_KEYS = [
  "energyKcal100g",
  "fat100g",
  "saturatedFat100g",
  "carbohydrates100g",
  "sugars100g",
  "fibre100g",
  "protein100g",
  "salt100g",
] as const;

function panelCount(product: Pick<Product, "nutriments">): number {
  const n = (product.nutriments ?? {}) as Record<string, unknown>;
  return PANEL_KEYS.filter((key) => typeof n[key] === "number" && Number.isFinite(n[key])).length;
}

/**
 * True when a fresh read would lose label details the stored record already
 * has: the ingredient list, or part of the nutrition panel. A refresh is then
 * skipped so a thinner or older source revision can never wipe a score.
 */
export function freshLosesLabelData(
  stored: Pick<Product, "ingredientsText" | "nutriments">,
  fresh: Pick<Product, "ingredientsText" | "nutriments">,
): boolean {
  const storedHasIngredients = Boolean(stored.ingredientsText?.trim());
  const freshHasIngredients = Boolean(fresh.ingredientsText?.trim());
  if (storedHasIngredients && !freshHasIngredients) return true;
  return panelCount(fresh) < panelCount(stored);
}

export type PanelKey = (typeof PANEL_KEYS)[number];

/** True when the record already carries an ingredient list or any nutrition figure. */
export function hasLabelData(product: Pick<Product, "ingredientsText" | "nutriments">): boolean {
  return Boolean(product.ingredientsText?.trim()) || panelCount(product) > 0;
}

/**
 * The nutrition figures a member may still add to a record: only the ones it does not state.
 * Figures already on file are shared with every shopper, so only the owner can replace them.
 */
export function missingPanelKeys(stored: Pick<Product, "nutriments">): PanelKey[] {
  const n = (stored.nutriments ?? {}) as Record<string, unknown>;
  return PANEL_KEYS.filter((key) => !(typeof n[key] === "number" && Number.isFinite(n[key])));
}
