import type { Product } from "@/services/products/types";

/**
 * A fruit-rich Christmas pudding is still an occasional sweet, but it is not
 * interchangeable with a selection box. At least 40% declared whole fruit and
 * nuts earns a 34 to 38 Poor ceiling, set by the rest of the label.
 */
const DECLARED_FRUIT_AND_NUTS =
  /\b(?:sultanas?|raisins?|currants?|(?:glac[ée]+\s+)?cherries|cranberries|dates?|figs?|apricots?|prunes?|mixed peel|orange peel|lemon peel|walnuts?|almonds?|pecans?|hazelnuts?)\b[^,();]*\((\d+(?:\.\d+)?)\s*%\)/gi;

export const FESTIVE_FRUIT_PUDDING = {
  minFruitAndNutPercent: 40,
  min: 34,
  max: 38,
} as const;

export function declaredFruitAndNutPercent(ingredientsText: string): number {
  let total = 0;
  for (const match of ingredientsText.matchAll(DECLARED_FRUIT_AND_NUTS)) {
    total += Number(match[1]);
  }
  return total;
}

export function festiveFruitPuddingCeiling(product: Product): number | null {
  const classification = `${product.name} ${product.category ?? ""} ${(product.nutriments.categoryTags ?? []).join(" ")}`;
  if (!/\bchristmas puddings?\b/i.test(classification)) return null;

  const fruitAndNuts = declaredFruitAndNutPercent(product.ingredientsText ?? "");
  if (fruitAndNuts < FESTIVE_FRUIT_PUDDING.minFruitAndNutPercent) return null;

  const { sugars100g: sugar, saturatedFat100g: saturatedFat, salt100g: salt } = product.nutriments;
  if (sugar === undefined || saturatedFat === undefined || salt === undefined ||
      ![sugar, saturatedFat, salt].every(Number.isFinite)) return null;

  const raw = 31 +
    0.15 * fruitAndNuts -
    0.25 * saturatedFat -
    2 * salt -
    0.05 * Math.max(0, sugar - 40);

  return Math.min(
    FESTIVE_FRUIT_PUDDING.max,
    Math.max(FESTIVE_FRUIT_PUDDING.min, Math.round(raw)),
  );
}
