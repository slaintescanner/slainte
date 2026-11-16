/**
 * The macro strip: protein, carbs and fat straight off the nutrition panel,
 * per 100 g or per serving. Display only; nothing here feeds the Sláinte Score.
 * A figure the pack does not declare (or that cannot be true) shows as not
 * listed rather than being worked out from other numbers.
 */
import type { Nutriments } from "@/services/products/types";

export type MacroKey = "protein" | "carbs" | "fat";

export interface MacroPill {
  key: MacroKey;
  label: string;
  /** "21 g", or undefined when the pack does not declare it. */
  value: string | undefined;
  /** The "of which" line, e.g. Sugars 2.8 g. */
  detail: { label: string; value: string } | undefined;
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 100;

export function formatGrams(value: number): string {
  if (value > 0 && value < 0.1) return "<0.1 g";
  const rounded = value >= 10 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} g`;
}

/** A carbohydrate total below its own sugars is a typo, so it is not shown. */
function declaredCarbs(n: Nutriments): number | undefined {
  const carbs = n.carbohydrates100g;
  if (!isNum(carbs)) return undefined;
  if (isNum(n.sugars100g) && n.sugars100g > carbs + 0.5) return undefined;
  return carbs;
}

function declaredFat(n: Nutriments): number | undefined {
  const fat = n.fat100g;
  if (!isNum(fat)) return undefined;
  if (isNum(n.saturatedFat100g) && n.saturatedFat100g > fat + 0.1) return undefined;
  return fat;
}

export function buildMacroStrip(n: Nutriments, servingGrams?: number): MacroPill[] {
  const factor = servingGrams !== undefined && servingGrams > 0 ? servingGrams / 100 : 1;
  const show = (v: number | undefined) => (v === undefined ? undefined : formatGrams(v * factor));
  const protein = isNum(n.protein100g) ? n.protein100g : undefined;
  const carbs = declaredCarbs(n);
  const fat = declaredFat(n);
  const sugars = isNum(n.sugars100g) ? n.sugars100g : undefined;
  const saturates = isNum(n.saturatedFat100g) ? n.saturatedFat100g : undefined;
  return [
    { key: "protein", label: "Protein", value: show(protein), detail: undefined },
    {
      key: "carbs",
      label: "Carbs",
      value: show(carbs),
      detail: sugars === undefined ? undefined : { label: "Sugars", value: show(sugars)! },
    },
    {
      key: "fat",
      label: "Fat",
      value: show(fat),
      detail: saturates === undefined ? undefined : { label: "Saturates", value: show(saturates)! },
    },
  ];
}

/**
 * Bars are eaten whole, so their nutrition opens per serving (the bar)
 * rather than per 100 g. Needs a pack-stated serving to switch.
 */
export function opensPerServing(
  product: { name: string; nutriments: Pick<Nutriments, "categoryTags"> },
  servingGrams: number | undefined,
): boolean {
  if (servingGrams === undefined || servingGrams <= 0 || servingGrams > 150) return false;
  const tags = product.nutriments.categoryTags ?? [];
  if (tags.some((tag) => /\bbars?\b/i.test(tag))) return true;
  return /\bbars?\b/i.test(product.name);
}

/** The usual bowl of a crispy or flaked breakfast cereal. */
export const CEREAL_BOWL_SERVING = "30 g";

/**
 * Breakfast cereals whose pack gives no serving still get the standard 30 g
 * bowl, so the per-serving switch appears. Granola, muesli, porridge and oats
 * pour heavier (40 to 45 g) and cereal bars are eaten whole, so they only use
 * a pack-stated serving. Display only.
 */
export function defaultServingSize(product: {
  name: string;
  nutriments: Pick<Nutriments, "categoryTags">;
}): string | undefined {
  const tags = (product.nutriments.categoryTags ?? []).map((t) => t.toLowerCase());
  if (!tags.some((t) => t.includes("breakfast cereal"))) return undefined;
  if (tags.some((t) => /\bbars?\b/.test(t))) return undefined;
  if (/granola|muesli|porridge|\boats?\b|\bbars?\b/i.test(product.name)) return undefined;
  return CEREAL_BOWL_SERVING;
}
