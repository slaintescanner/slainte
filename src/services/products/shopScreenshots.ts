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
 * word order are set aside; both identifying word sets must agree. Extra or missing variant
 * words are not safe evidence for a label shared with other shoppers.
 */
export function screenshotsNamePage(page: Named, shots: Named): boolean {
  const a = new Set([...nameWords(page.name), ...nameWords(page.brand ?? "")]);
  const b = new Set([...nameWords(shots.name), ...nameWords(shots.brand ?? "")]);
  return a.size >= 2 && a.size === b.size && [...a].every((word) => b.has(word));
}

export type ScreenshotIdentity =
  | { ok: true; name: string; /** True when the label may be kept for the next shopper. */ keep: boolean }
  | { ok: false; message: string };

/**
 * Whose product the screenshots are scored as. A name the shop itself confirmed, matched exactly
 * by the screenshots, is the only case kept for other shoppers. Shops often refuse to answer the
 * server, so without that the shopper still gets their own score, named by the screenshots or
 * else by the page, and nothing is kept. Screenshots that plainly name another product are refused.
 */
export function screenshotIdentity(input: {
  /** The page's name as the shop told the server, when it answered. */
  confirmed: string | null;
  /** The page's name as the phone read it. */
  phone: string;
  shotName: string;
  shotBrand: string;
}): ScreenshotIdentity {
  const shots = { name: input.shotName, brand: input.shotBrand };
  const named = input.shotName.length >= 2;
  if (input.confirmed && named && screenshotsNamePage({ name: input.confirmed }, shots))
    return { ok: true, name: input.confirmed, keep: true };
  const page = input.confirmed ?? input.phone;
  if (!named) {
    return page.length >= 4
      ? { ok: true, name: page, keep: false }
      : { ok: false, message: "Add a screenshot that shows the product's name too." };
  }
  const a = nameWords(page);
  const b = new Set([...nameWords(input.shotName), ...nameWords(input.shotBrand)]);
  // A very short page name is often the shop's own helper heading, not the product: no evidence either way.
  if (a.size >= 3 && b.size >= 2 && ![...a].some((word) => b.has(word)))
    return { ok: false, message: "Those screenshots look like a different product. Add screenshots of this one." };
  return { ok: true, name: input.shotName, keep: false };
}
