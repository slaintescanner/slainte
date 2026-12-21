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
  const nutriments: Record<string, number> = {};
  for (const [from, to] of KEYS) {
    const value = per100[from];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) nutriments[to] = value;
  }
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
