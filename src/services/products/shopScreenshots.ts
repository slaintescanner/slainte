/**
 * Turns what the label reader saw in a shopper's screenshots of a shop page into the label the
 * shop scorer takes. Only printed values pass through: a figure the screenshots did not show
 * stays absent, so the shared scorer's minimum-data gate decides whether there is a score.
 */
import type { LabelData } from "./labelData";
import { nameWords } from "./shopNameMatch";

const KEYS = [
  ["energyKcal", "energy-kcal_100g"],
  ["fat", "fat_100g"],
  ["saturatedFat", "saturated-fat_100g"],
  ["carbohydrate", "carbohydrates_100g"],
  ["sugars", "sugars_100g"],
  ["fibre", "fiber_100g"],
  ["protein", "proteins_100g"],
  ["salt", "salt_100g"],
] as const;

export function screenshotLabel(label: LabelData): { ingredients: string | null; nutriments: Record<string, number> } {
  const per100 = label.per100g ?? {};
  const nutriments: Record<string, number> = {};
  for (const [from, to] of KEYS) {
    const value = per100[from];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) nutriments[to] = value;
  }
  const ingredients = label.ingredientsText?.trim() ?? "";
  return { ingredients: ingredients.length >= 3 ? ingredients : null, nutriments };
}

/** Why screenshots that were read still gave no score, in words for the shopper. */
export function screenshotGapMessage(read: { ingredients: string | null; nutriments: Record<string, number> }): string {
  const table = Object.keys(read.nutriments).length > 0;
  if (!read.ingredients && !table) return "Those screenshots did not show an ingredients list or a nutrition table.";
  if (!read.ingredients) return "Those screenshots did not show the ingredients list. Add one that does.";
  if (!table) return "Those screenshots did not show the per 100 g nutrition table. Add one that does.";
  const missing = (
    [
      ["energy-kcal_100g", "calories"],
      ["saturated-fat_100g", "saturates"],
      ["sugars_100g", "sugars"],
      ["salt_100g", "salt"],
    ] as const
  )
    .filter(([key]) => read.nutriments[key] === undefined)
    .map(([, word]) => word);
  if (missing.length) return `The ${missing.join(" and ")} per 100 g could not be read. Add a screenshot that shows the full nutrition table.`;
  return "Those were read, but Sláinte cannot score this kind of product yet.";
}

type Named = { name: string; brand?: string | null | undefined };

/**
 * True when the screenshots name the product the shop page names. Pack sizes, filler words and
 * word order are set aside; the shorter name must sit almost wholly inside the longer one, so a
 * different flavour or a different product never passes. One shared word is not enough.
 */
export function screenshotsNamePage(page: Named, shots: Named): boolean {
  const a = new Set([...nameWords(page.name), ...nameWords(page.brand ?? "")]);
  const b = new Set([...nameWords(shots.name), ...nameWords(shots.brand ?? "")]);
  let shared = 0;
  for (const word of a) if (b.has(word)) shared += 1;
  const smaller = Math.min(a.size, b.size);
  return shared >= 2 && shared / smaller >= 0.8;
}
