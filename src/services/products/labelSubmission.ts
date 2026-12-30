/**
 * Turns what a label photo showed into the product that gets saved for a barcode no source
 * carries. Only printed values pass through: a figure the photo did not show stays absent,
 * so the shared scorer's minimum-data gate decides whether the pack can be scored.
 */
import type { LabelData } from "./labelData";
import type { ProductSubmission } from "./submitProduct.server";

const KEYS = [
  ["energyKcal", "energyKcal100g"],
  ["fat", "fat100g"],
  ["saturatedFat", "saturatedFat100g"],
  ["carbohydrate", "carbohydrates100g"],
  ["sugars", "sugars100g"],
  ["fibre", "fibre100g"],
  ["protein", "protein100g"],
  ["salt", "salt100g"],
] as const;

export function labelSubmission(barcode: string, label: LabelData): ProductSubmission {
  const per100 = label.per100g ?? {};
  const nutriments: Record<string, number | string> = {};
  for (const [from, to] of KEYS) {
    const value = per100[from];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) nutriments[to] = value;
  }
  // The serving printed on the pack is shown only, never scored.
  const serving = label.servingSize?.trim();
  if (serving) nutriments["servingSize"] = serving;
  const name = label.productName?.trim() || label.brand?.trim() || "";
  const brand = label.brand?.trim();
  const ingredients = label.ingredientsText?.trim();
  return {
    barcode,
    name: (name.length >= 2 ? name : "This product").slice(0, 120),
    ...(brand ? { brand: brand.slice(0, 80) } : {}),
    ...(ingredients ? { ingredientsText: ingredients } : {}),
    nutriments,
    source: "label_photo",
  };
}

/**
 * What the label declared beside its figures: allergens, traces and the serving. Null when it declared none.
 * Kept in the richer product record for a brand-new barcode too, so the first photo loses nothing.
 */
export function labelDeclarations(barcode: string, label: LabelData): Record<string, unknown> | null {
  const contains = (label.allergensContains ?? []).map((entry) => entry.trim()).filter(Boolean);
  const traces = (label.allergensTraces ?? []).map((entry) => entry.trim()).filter(Boolean);
  const serving = label.servingSize?.trim();
  if (contains.length === 0 && traces.length === 0 && !serving) return null;
  const submission = labelSubmission(barcode, label);
  return {
    code: barcode,
    product_name: submission.name,
    brands: submission.brand ?? null,
    ingredients_text: submission.ingredientsText ?? null,
    allergens_tags: contains.map((entry) => `en:${entry.toLowerCase()}`),
    traces_tags: traces.map((entry) => `en:${entry.toLowerCase()}`),
    serving_size: serving ?? null,
    last_modified_t: Math.floor(Date.now() / 1000),
  };
}
