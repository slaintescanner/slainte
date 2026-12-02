/**
 * Sugar tiers, read from the ingredient list. Browser safe.
 * 1 Intrinsic: whole or dried fruit (dates, figs, raisins...), plain dairy.
 * 2 Free sweeteners: honey, maple syrup, agave, fruit juice concentrate.
 * 3 Refined added sugars: sugar, glucose-fructose syrup, dextrose, maltodextrin...
 * Only the fibre offset changes the score: when the sweetness comes from whole
 * dried fruit, no refined sugar is listed and fibre is above 6 g per 100 g, the
 * sugar figure is halved before the nutrition points.
 */
export type SugarTier = "intrinsic" | "free" | "refined";

export const FIBRE_OFFSET_MIN_FIBRE = 6;
/** Share of label sugar scored when it sits in a whole dried-fruit fibre matrix. */
export const FIBRE_OFFSET_SUGAR_SHARE = 0.5;

const INTRINSIC = /\b(dates?|figs?|raisins?|sultanas?|prunes?|apricots?|currants?|cranberr(?:y|ies)|apples?|bananas?|berr(?:y|ies)|milk|yogh?urt)\b/i;
const DRIED_FRUIT = /\b(dates?|figs?|raisins?|sultanas?|prunes?|dried (?:apricots?|apples?|cranberr(?:y|ies)|fruit)|currants?)\b/i;
const FREE = /\b(honey|maple syrup|agave|fruit juice concentrate|juice concentrate|date syrup|coconut sugar|coconut nectar)\b/i;
const REFINED = /\b(sugar|glucose|fructose|dextrose|sucrose|maltodextrin|invert|corn syrup|rice syrup|golden syrup|treacle|molasses)\b/i;

function topLevel(text: string): string {
  return text.replace(/\([^)]*\)/g, " ").replace(/\[[^\]]*\]/g, " ");
}

export function sugarTiers(ingredientsText?: string): SugarTier[] {
  if (!ingredientsText) return [];
  const text = topLevel(ingredientsText);
  const withoutFree = text.replace(FREE, " ").replace(new RegExp(FREE.source, "gi"), " ");
  const tiers: SugarTier[] = [];
  if (INTRINSIC.test(text)) tiers.push("intrinsic");
  if (FREE.test(text)) tiers.push("free");
  if (REFINED.test(withoutFree)) tiers.push("refined");
  return tiers;
}

/** Sugar figure used for nutrition points, after the dried-fruit fibre offset. */
export function effectiveSugars(
  sugars100g: number | undefined,
  fibre100g: number | undefined,
  ingredientsText?: string,
): number | undefined {
  if (sugars100g === undefined || fibre100g === undefined) return sugars100g;
  if (fibre100g <= FIBRE_OFFSET_MIN_FIBRE || !ingredientsText) return sugars100g;
  const text = topLevel(ingredientsText);
  if (!DRIED_FRUIT.test(text)) return sugars100g;
  if (sugarTiers(ingredientsText).includes("refined")) return sugars100g;
  return sugars100g * FIBRE_OFFSET_SUGAR_SHARE;
}
