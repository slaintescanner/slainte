import type { Product } from "@/services/products/types";
import { NUTRIENT_CUTOFFS, NUTRIENT_SCALES } from "./thresholds";
import type { Concern, SláinteScoreResult } from "./types";

export type NutrientIcon =
  | "energy"
  | "sugars"
  | "saturatedFat"
  | "salt"
  | "fibre"
  | "protein"
  | "additives";

export interface NutrientPanelRow {
  key: string;
  label: string;
  icon: NutrientIcon;
  /** Preformatted raw value, e.g. "1.4 g" or "6". */
  value: string;
  verdict: string;
  concern: Concern;
  /** Optional graded scale shown when the row is expanded. */
  scale?: NutrientScaleRow;
  /** Non-numeric expandable content, e.g. the additive list. */
  expandable?: "additives";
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


export function buildNutrientPanel(
  product: Product,
  result: SláinteScoreResult,
): NutrientPanel {
  const n = product.nutriments;
  const c = result.nutrition.components;
  const negatives: NutrientPanelRow[] = [];
  const positives: NutrientPanelRow[] = [];

  // A row is grouped by the colour it already has: green rows are positives,
  // anything with a level of concern is a negative.
  const place = (row: NutrientPanelRow) => {
    if (row.concern === "none") positives.push(row);
    else negatives.push(row);
  };

  if (typeof n.energyKcal100g === "number") {
    const points = c.energy ?? 0;
    place({
      key: "energy",
      label: "Energy",
      icon: "energy",
      value: `${Math.round(n.energyKcal100g)} kcal`,
      verdict: level(
        points,
        "Energy dense for its category",
        "A moderate amount of energy",
        "Light in energy",
      ),
      concern: negativeConcern(points),
      scale: scaleFor("energy", n.energyKcal100g),
    });
  }

  if (typeof n.sugars100g === "number") {
    const points = c.sugars ?? 0;
    const verdict =
      n.sugars100g >= NUTRIENT_CUTOFFS.sugarsHigh
        ? "High in sugars"
        : n.sugars100g <= NUTRIENT_CUTOFFS.sugarsLow
          ? "Low in sugars"
          : "A moderate amount of sugars";
    place({
      key: "sugars",
      label: "Sugars",
      icon: "sugars",
      value: `${round2(n.sugars100g)} g`,
      verdict,
      concern: negativeConcern(points),
      scale: scaleFor("sugars", n.sugars100g),
    });
  }

  if (typeof n.saturatedFat100g === "number") {
    const points = c.saturatedFat ?? 0;
    place({
      key: "saturatedFat",
      label: "Saturated fat",
      icon: "saturatedFat",
      value: `${round2(n.saturatedFat100g)} g`,
      verdict: level(
        points,
        "High in saturated fat",
        "A moderate amount of saturated fat",
        "Low in saturated fat",
      ),
      concern: negativeConcern(points),
      scale: scaleFor("saturatedFat", n.saturatedFat100g),
    });
  }

  if (typeof n.salt100g === "number") {
    const points = c.salt ?? 0;
    const concern =
      n.salt100g >= NUTRIENT_CUTOFFS.saltHigh ? "high" : negativeConcern(points);
    const verdict =
      n.salt100g >= NUTRIENT_CUTOFFS.saltHigh
        ? "Salt is on the high side"
        : level(points, "Salt is on the high side", "A moderate amount of salt", "Low in salt");
    place({
      key: "salt",
      label: "Salt",
      icon: "salt",
      value: `${round2(n.salt100g)} g`,
      verdict,
      concern,
      scale: scaleFor("salt", n.salt100g),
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
    const points = c.fibre ?? 0;
    place({
      key: "fibre",
      label: "Fibre",
      icon: "fibre",
      value: `${round2(n.fibre100g)} g`,
      verdict:
        n.fibre100g >= NUTRIENT_CUTOFFS.fibreGood
          ? "Good source of fibre"
          : points >= 1
            ? "Some fibre"
            : "Little fibre",
      concern: positiveConcern(points),
      scale: scaleFor("fibre", n.fibre100g),
    });
  }

  if (typeof n.protein100g === "number") {
    const points = c.protein ?? 0;
    place({
      key: "protein",
      label: "Protein",
      icon: "protein",
      value: `${round2(n.protein100g)} g`,
      verdict:
        points >= 3 ? "Good source of protein" : points >= 1 ? "Some protein" : "Little protein",
      concern: positiveConcern(points),
      scale: scaleFor("protein", n.protein100g),
    });
  }

  negatives.sort((a, b) => NEGATIVE_ORDER.indexOf(a.concern) - NEGATIVE_ORDER.indexOf(b.concern));
  positives.sort((a, b) => POSITIVE_ORDER.indexOf(a.concern) - POSITIVE_ORDER.indexOf(b.concern));

  return { negatives, positives };
}
