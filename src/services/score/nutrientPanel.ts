import type { Product } from "@/services/products/types";
import { BEVERAGE_NAME_PATTERN, CHOCOLATE_LED_PATTERN, LIVE_FERMENTED_DRINK_PATTERN, NUTRIENT_CUTOFFS, NUTRIENT_SCALES, SWEET_BAKERY_PATTERN } from "./thresholds";
import { REFERENCE_INTAKE, dailyLine, percentOfDay, servingLine } from "./dailyReference";
import type { Concern, SláinteScoreResult } from "./types";

/**
 * "per serving (30 g)" for the calories line. Pack text that already carries
 * brackets, such as "1 serving (50 ml)", is never wrapped in a second pair.
 */
export function perServingNote(servingSize: string): string {
  const text = servingSize.trim();
  const plain = text.match(/^(?:1|one|a|per)?\s*serving\s*\(([^()]+)\)$/i);
  if (plain?.[1]) return `kcal per serving (${plain[1].trim()})`;
  return /[()]/.test(text) ? `kcal per serving: ${text}` : `kcal per serving (${text})`;
}

export type NutrientIcon =
  | "energy"
  | "sugars"
  | "saturatedFat"
  | "salt"
  | "fibre"
  | "protein"
  | "additives"
  | "glutenFree";

export interface NutrientPanelRow {
  key: string;
  label: string;
  icon: NutrientIcon;
  /** Preformatted raw value, e.g. "1.4 g" or "6". */
  value: string;
  verdict: string;
  concern: Concern;
  /** What 100 g means against an adult's daily reference intake. */
  daily?: string | undefined;
  /** Optional graded scale shown when the row is expanded. */
  scale?: NutrientScaleRow;
  /** Non-numeric expandable content, e.g. the additive list. */
  expandable?: "additives";
  /** Short positive tag shown under the verdict, e.g. "All natural sugars". Display only. */
  note?: string | undefined;
}

export interface NutrientScaleRow {
  value: number;
  breakpoints: number[];
  direction: "lowerBetter" | "higherBetter";
  openEnded?: boolean | undefined;
}

function scaleFor(
  key: keyof typeof NUTRIENT_SCALES,
  value: number,
): NutrientScaleRow {
  const scale = NUTRIENT_SCALES[key];
  return {
    value,
    breakpoints: [...scale.breakpoints],
    direction: scale.direction,
    openEnded: "openEnded" in scale ? scale.openEnded : undefined,
  };
}

export interface NutrientPanel {
  negatives: NutrientPanelRow[];
  positives: NutrientPanelRow[];
}

const NEGATIVE_ORDER: Concern[] = ["high", "moderate", "low", "none"];
const POSITIVE_ORDER: Concern[] = ["none", "low", "moderate", "high"];

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Grams (or ml, treated the same) in one serving, parsed from pack text like
 * "30 g", "250ml" or "1 biscuit (11.5 g)". Undefined when the pack gives no
 * usable size, in which case no per-serving figure is shown.
 */
export function parseServingGrams(servingSize?: string): number | undefined {
  if (!servingSize) return undefined;
  const match = servingSize.match(/(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i);
  if (!match) return undefined;
  const grams = Number(match[1]!.replace(",", "."));
  return Number.isFinite(grams) && grams > 0 ? grams : undefined;
}

/**
 * Index (0-3) of the scale segment a value falls in, so the dot and the bar
 * underneath it always tell the same story.
 */
function segmentIndex(key: keyof typeof NUTRIENT_SCALES, value: number): 0 | 1 | 2 | 3 {
  const [, b1, b2, b3] = NUTRIENT_SCALES[key].breakpoints;
  if (value < b1) return 0;
  if (value < b2) return 1;
  if (value < b3) return 2;
  return 3;
}

/** Segment colour as a concern, respecting which end of the scale is good. */
function segmentConcern(key: keyof typeof NUTRIENT_SCALES, value: number): Concern {
  const index = segmentIndex(key, value);
  const order: Concern[] =
    NUTRIENT_SCALES[key].direction === "lowerBetter"
      ? ["none", "low", "moderate", "high"]
      : ["high", "moderate", "low", "none"];
  return order[index]!;
}

/** Verdict wording keyed off the same segment as the colour. */
function segmentVerdict(
  key: keyof typeof NUTRIENT_SCALES,
  value: number,
  wording: [string, string, string, string],
): string {
  return wording[segmentIndex(key, value)]!;
}


/**
 * A product earns the Gluten free badge only when it actually claims it —
 * a gluten-free label tag or pack text — never from allergens merely being
 * silent on gluten.
 */
export function isGlutenFree(product: Product): boolean {
  const labels = product.nutriments.labels ?? [];
  if (
    labels.some((label) => {
      const normal = label.toLowerCase().replace(/[-_]+/g, " ");
      return (
        normal.includes("gluten free") ||
        normal.includes("no gluten") ||
        normal.includes("sans gluten") ||
        normal.includes("glutenfrei")
      );
    })
  ) {
    return true;
  }
  const text = (product.ingredientsText ?? "").toLowerCase();
  return /\bgluten[\s-]?free\b/.test(text);
}

/**
 * Sweets, chocolate, biscuits and festive packs never earn a protein badge:
 * milk powder or peanuts in a sugary treat should not read as a health claim.
 */
/**
 * True when the ingredient list opens with chocolate, so the product is a
 * chocolate confection whatever the shop filed it under. Drinks and powders are
 * left out so a hot chocolate stays a beverage.
 */
export function isChocolateLedConfectionery(product: Product): boolean {
  const ingredients = (product.ingredientsText ?? "").trim();
  if (!ingredients || !CHOCOLATE_LED_PATTERN.test(ingredients)) return false;
  if ((product.category ?? "").trim().toLowerCase() === "beverage") return false;
  return !BEVERAGE_NAME_PATTERN.test([product.name, product.brand].filter(Boolean).join(" "));
}

export function isConfectionery(product: Product): boolean {
  const text = [product.name, product.brand, product.category, ...(product.nutriments.categoryTags ?? [])]
    .filter(Boolean)
    .join(" ");
  if (/\bprotein\b/i.test(text)) return false;
  return (
    SWEET_BAKERY_PATTERN.test(text) ||
    /\bchocolates?\b|peanut butter cups?/i.test(text) ||
    isChocolateLedConfectionery(product)
  );
}

export function buildNutrientPanel(
  product: Product,
  result: SláinteScoreResult,
  servingSize?: string,
  zeroSaltDefault = false,
): NutrientPanel {
  const n = product.nutriments;
  const negatives: NutrientPanelRow[] = [];
  const positives: NutrientPanelRow[] = [];

  // A row is grouped by the colour it already has: green rows are positives,
  // anything with a level of concern is a negative.
  // Drinks are not meant to carry fibre or protein, so low amounts are never a warning.
  const drink =
    BEVERAGE_NAME_PATTERN.test([product.name, product.brand].filter(Boolean).join(" ")) ||
    LIVE_FERMENTED_DRINK_PATTERN.test(`${product.name} ${product.ingredientsText ?? ""}`);
  const place = (row: NutrientPanelRow) => {
    if (row.concern === "none") positives.push(row);
    else if (drink && (row.key === "fibre" || row.key === "protein")) return;
    else negatives.push(row);
  };

  if (isGlutenFree(product)) {
    place({
      key: "glutenFree",
      label: "Gluten free",
      icon: "glutenFree",
      value: "Yes",
      verdict: "Gluten free",
      concern: "none",
    });
  }



  if (typeof n.energyKcal100g === "number") {
    // Energy and calories are the same thing; the pack's serving size lets us
    // show what one portion actually delivers alongside the per 100 g figure.
    const servingGrams = parseServingGrams(servingSize);
    const servingKcal =
      servingGrams !== undefined ? Math.round((n.energyKcal100g * servingGrams) / 100) : undefined;
    const perDay = dailyLine(percentOfDay(n.energyKcal100g, REFERENCE_INTAKE.energyKcal), "energy");
    place({
      key: "energy",
      label: "Calories",
      icon: "energy",
      value: `${Math.round(n.energyKcal100g)} kcal`,
      verdict: segmentVerdict("energy", n.energyKcal100g, [
        "Light in calories",
        "A moderate amount of calories",
        "Fairly high in calories",
        "High in calories for its category",
      ]),
      concern: segmentConcern("energy", n.energyKcal100g),
      daily:
        servingKcal !== undefined && servingSize
          ? `${servingKcal} ${perServingNote(servingSize)}. ${perDay}`
          : perDay,
      scale: scaleFor("energy", n.energyKcal100g),
    });
  }

  if (typeof n.sugars100g === "number") {
    place({
      key: "sugars",
      label: "Sugars",
      icon: "sugars",
      value: `${round2(n.sugars100g)} g`,
      verdict: segmentVerdict("sugars", n.sugars100g, [
        "Low in sugars",
        "A moderate amount of sugars",
        "Fairly high in sugars",
        "High in sugars",
      ]),
      concern: segmentConcern("sugars", n.sugars100g),
      daily: dailyLine(percentOfDay(n.sugars100g, REFERENCE_INTAKE.sugars), "sugar intake"),
      scale: scaleFor("sugars", n.sugars100g),
    });
  }

  if (typeof n.saturatedFat100g === "number") {
    place({
      key: "saturatedFat",
      label: "Saturated fat",
      icon: "saturatedFat",
      value: `${round2(n.saturatedFat100g)} g`,
      verdict: segmentVerdict("saturatedFat", n.saturatedFat100g, [
        "Low in saturated fat",
        "A moderate amount of saturated fat",
        "Fairly high in saturated fat",
        "High in saturated fat",
      ]),
      concern: segmentConcern("saturatedFat", n.saturatedFat100g),
      daily: dailyLine(percentOfDay(n.saturatedFat100g, REFERENCE_INTAKE.saturatedFat), "saturated fat limit"),
      scale: scaleFor("saturatedFat", n.saturatedFat100g),
    });
  }

  const salt = typeof n.salt100g === "number" ? n.salt100g : zeroSaltDefault ? 0 : undefined;
  if (salt !== undefined) {
    // Salt keeps its hard cutoff: past it the row is red whatever the segment.
    const veryHigh = salt >= NUTRIENT_CUTOFFS.saltHigh;
    place({
      key: "salt",
      label: "Salt",
      icon: "salt",
      value: `${round2(salt)} g`,
      verdict: zeroSaltDefault && n.salt100g === undefined
        ? "Not declared, scored as 0 g"
        : veryHigh
        ? "Salt is on the high side"
        : segmentVerdict("salt", salt, [
            "Low in salt",
            "A moderate amount of salt",
            "Fairly high in salt",
            "Salt is on the high side",
          ]),
      concern: veryHigh ? "high" : segmentConcern("salt", salt),
      daily: dailyLine(percentOfDay(salt, REFERENCE_INTAKE.salt), "salt limit"),
      scale: scaleFor("salt", salt),
    });
  }

  // Additives fold into the same list rather than sitting in their own box.
  const high = result.additives.filter((item) => item.concern === "high").length;
  const moderate = result.additives.filter((item) => item.concern === "moderate").length;
  const total = result.additives.length;
  if (total > 0) {
    const concern: Concern = high > 0 ? "high" : moderate > 0 ? "moderate" : "low";
    place({
      key: "additives",
      label: "Additives",
      icon: "additives",
      value: `${total}`,
      verdict:
        high > 0
          ? "Contains additives to avoid"
          : moderate > 0
            ? "Contains additives worth a look"
            : result.additives.some((item) => item.concern === "low")
              ? lowVerdict(result.additives)
              : "Additives with no attention flags",
      concern,
      expandable: "additives",
    });
  } else {
    place({
      key: "additives",
      label: "Additives",
      icon: "additives",
      value: "0",
      verdict: "No additives declared on this label",
      concern: "none",
    });
  }

  if (typeof n.fibre100g === "number") {
    const fibreVerdict = segmentVerdict("fibre", n.fibre100g, [
      "Little fibre",
      "Some fibre",
      "A decent amount of fibre",
      "Good source of fibre",
    ]);
    place({
      key: "fibre",
      label: "Fibre",
      icon: "fibre",
      value: `${round2(n.fibre100g)} g`,
      verdict: n.fibre100gEstimated === true ? `${fibreVerdict} (estimated)` : fibreVerdict,
      concern: segmentConcern("fibre", n.fibre100g),
      daily: dailyLine(percentOfDay(n.fibre100g, REFERENCE_INTAKE.fibre), "fibre target"),
      scale: scaleFor("fibre", n.fibre100g),
    });
  }

  if (typeof n.protein100g === "number") {
    const treat = isConfectionery(product);
    const proteinConcern = segmentConcern("protein", n.protein100g);
    place({
      key: "protein",
      label: "Protein",
      icon: "protein",
      value: `${round2(n.protein100g)} g`,
      verdict: treat ? "Not a protein food" : segmentVerdict("protein", n.protein100g, [
        "Little protein",
        "Some protein",
        "A decent amount of protein",
        "Good source of protein",
      ]),
      concern: treat && proteinConcern === "none" ? "low" : proteinConcern,
      daily: dailyLine(percentOfDay(n.protein100g, REFERENCE_INTAKE.protein), "protein needs"),
      scale: scaleFor("protein", n.protein100g),
    });
  }


  negatives.sort((a, b) => NEGATIVE_ORDER.indexOf(a.concern) - NEGATIVE_ORDER.indexOf(b.concern));
  positives.sort((a, b) => POSITIVE_ORDER.indexOf(a.concern) - POSITIVE_ORDER.indexOf(b.concern));

  return { negatives, positives };
}

/** Which nutriment feeds each row, and the wording used for its daily line. */
const SERVING_ROWS: Record<
  string,
  { nutriment: "energyKcal100g" | "sugars100g" | "saturatedFat100g" | "salt100g" | "fibre100g" | "protein100g"; reference: keyof typeof REFERENCE_INTAKE; wording: string }
> = {
  energy: { nutriment: "energyKcal100g", reference: "energyKcal", wording: "energy" },
  sugars: { nutriment: "sugars100g", reference: "sugars", wording: "sugar intake" },
  saturatedFat: { nutriment: "saturatedFat100g", reference: "saturatedFat", wording: "saturated fat limit" },
  salt: { nutriment: "salt100g", reference: "salt", wording: "salt limit" },
  fibre: { nutriment: "fibre100g", reference: "fibre", wording: "fibre target" },
  protein: { nutriment: "protein100g", reference: "protein", wording: "protein needs" },
};

/**
 * The same panel with every number scaled to one serving. Verdicts and
 * concern colours stay as they are (they describe the food itself, not the
 * portion), and the per-100 g scale bars are dropped because their
 * breakpoints only make sense per 100 g.
 */
export function panelForServing(
  panel: NutrientPanel,
  product: Product,
  servingGrams: number,
): NutrientPanel {
  const scaleRows = (rows: NutrientPanelRow[]): NutrientPanelRow[] =>
    rows.map((row) => {
      const config = SERVING_ROWS[row.key];
      // Scale bars are per-100 g breakpoints, so they are dropped here.
      const { scale: _dropped, ...base } = row;
      if (!config) return base;
      const per100 = product.nutriments[config.nutriment];
      if (typeof per100 !== "number") return base;
      const perServing = (per100 * servingGrams) / 100;
      return {
        ...base,
        value: row.key === "energy" ? `${Math.round(perServing)} kcal` : `${round2(perServing)} g`,
        daily: servingLine(percentOfDay(perServing, REFERENCE_INTAKE[config.reference]), config.wording),
      };
    });
  return { negatives: scaleRows(panel.negatives), positives: scaleRows(panel.positives) };
}

/** Low-attention additives are named, so the header never contradicts the badges beneath it. */
function lowVerdict(additives: { concern: string; functionalClass?: string | null | undefined }[]): string {
  const low = additives.filter((item) => item.concern === "low");
  const sweet = low.filter((item) => /sweeten/i.test(item.functionalClass ?? "")).length;
  if (sweet === low.length) {
    return `${sweet === 1 ? "1 sweetener" : `${sweet} sweeteners`} to note, no high-risk flags`;
  }
  return `${low.length === 1 ? "1 additive" : `${low.length} additives`} to note, no high-risk flags`;
}
