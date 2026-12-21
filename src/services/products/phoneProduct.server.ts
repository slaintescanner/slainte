import type { z } from "zod/v4";
import type { PhoneProduct, ProductCard } from "@/lib/api-schemas/product";
import type { Product } from "./types";
import { shortProductName } from "./displayName";
import { isIrishProduct } from "./irish";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isMedicineProduct } from "@/services/score/medicine";
import { cosmeticOneLiner, cosmeticTypeLine, foodHeadline, supplementOneLiner } from "@/services/score/oneLiner";
import { ingredientSummaryFor, summaryFor } from "@/services/score/productSummary";
import { bandFor } from "@/services/score/thresholds";
import { foodBreakdown, foodWhy } from "@/services/score/phoneBreakdown";
import { summariseCosmetic } from "@/services/score/cosmeticSummary";

type Flag = z.input<typeof PhoneProduct>["flagged"][number];

/** The site origin people open product links on. */
function siteOrigin(): string {
  return (process.env["LOVABLE_SITE_URL"] ?? "https://tryslainte.ie").replace(/\/$/, "");
}

/**
 * One product as the phone app shows it. Uses the same scorer order and copy
 * as the product page, so the app can never disagree with the site.
 */
export function toPhoneProduct(product: Product): z.input<typeof PhoneProduct> {
  const n = product.nutriments;
  const base = {
    barcode: product.barcode,
    name: shortProductName(product) || product.name,
    brand: product.brand ?? null,
    imageUrl: product.imageUrl?.startsWith("https://") ? product.imageUrl : null,
    irish: isIrishProduct(product),
    servingSize: n.servingSize ?? null,
    ingredients: product.ingredientsText ?? null,
    webUrl: `${siteOrigin()}/product/${product.barcode}`,
  };
  const extra = { breakdown: null, tally: null, why: null };
  const none = { score: null, band: null, headline: null, summary: null, nutritionPer100: [], flagged: [] as Flag[], ...extra };
  const tallyOf = (r: Parameters<typeof summariseCosmetic>[0]) => {
    const t = summariseCosmetic(r);
    return { total: t.total, rows: t.rows.map((row) => ({ label: row.label, concern: row.concern, count: row.count })) };
  };
  if (isMedicineProduct(product)) return { ...base, ...none, kind: "care" };

  const flagsOf = (entries: { displayName: string; concern: string; effect?: string | undefined; explanation: string; known: boolean }[]): Flag[] =>
    entries
      .filter((e) => e.known && e.concern !== "none")
      .map((e) => ({ name: e.displayName, concern: e.concern as Flag["concern"], note: e.effect ?? e.explanation }));

  const cosmetic = isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
  if (cosmetic) {
    return {
      ...base,
      kind: "care",
      score: cosmetic.score,
      band: cosmetic.band,
      headline: cosmeticTypeLine(cosmetic, product) ?? cosmeticOneLiner(cosmetic, isHouseholdProduct(product), bandFor(cosmetic.score).verdict),
      summary: ingredientSummaryFor(product, cosmetic),
      nutritionPer100: [],
      flagged: flagsOf(cosmetic.ingredients),
      ...extra,
      tally: tallyOf(cosmetic),
    };
  }
  if (isSupplementProduct(product)) {
    const s = calculateSupplementScore(product);
    if (!s) return { ...base, ...none, kind: "supplement" };
    return {
      ...base,
      kind: "supplement",
      score: s.score,
      band: s.band,
      headline: supplementOneLiner(s, product),
      summary: ingredientSummaryFor(product, s, true),
      nutritionPer100: [],
      flagged: flagsOf(s.ingredients),
      ...extra,
      tally: tallyOf(s),
    };
  }

  const rows: [string, number | undefined, string][] = [
    ["Energy", n.energyKcal100g, "kcal"],
    ["Fat", n.fat100g, "g"],
    ["Saturated fat", n.saturatedFat100g, "g"],
    ["Carbohydrate", n.carbohydrates100g, "g"],
    ["Sugars", n.sugars100g, "g"],
    ["Fibre", n.fibre100g, "g"],
    ["Protein", n.protein100g, "g"],
    ["Salt", n.salt100g, "g"],
  ];
  const nutritionPer100 = rows
    .filter((r): r is [string, number, string] => typeof r[1] === "number" && Number.isFinite(r[1]))
    .map(([label, value, unit]) => ({ label, value, unit }));
  if (!meetsFoodMinimumData(product)) return { ...base, ...none, nutritionPer100, kind: "food" };
  const food = calculateFoodScore(product);
  return {
    ...base,
    kind: "food",
    score: food.score,
    band: food.band,
    headline: foodHeadline(product, food),
    summary: summaryFor(product, food),
    nutritionPer100,
    flagged: food.flaggedIngredients
      .filter((f) => f.concern !== "none")
      .map((f) => ({ name: f.ingredient, concern: f.concern as Flag["concern"], note: f.explanation })),
    breakdown: foodBreakdown(product, food),
    tally: null,
    why: foodWhy(product, food),
  };
}

export function toProductCard(product: Product): z.input<typeof ProductCard> {
  const p = toPhoneProduct(product);
  return { barcode: p.barcode, name: p.name, brand: p.brand, imageUrl: p.imageUrl, score: p.score, band: p.band };
}
