import type { Product } from "@/services/products/types";
import type { Concern, SláinteScoreResult } from "./types";
import type { NutrientIcon } from "./nutrientPanel";
import { SCORE_BANDS } from "./thresholds";

/**
 * Lowest score that still counts as Good. A positive diet claim never sits
 * under a score that says otherwise, so a Bad or Poor product gets no such chip.
 */
const GOOD_MIN = SCORE_BANDS.find((entry) => entry.band === "Good")?.min ?? 50;

/**
 * EU Reference Intakes for an average adult, the same figures printed on Irish
 * and EU packs. Used only to explain what a value means for a day: none of this
 * feeds the Sláinte Score.
 */
export const REFERENCE_INTAKE = {
  energyKcal: 2000,
  sugars: 90,
  saturatedFat: 20,
  salt: 6,
  fat: 70,
  protein: 50,
  fibre: 30,
} as const;

/** Share of an adult's day used by 100 g of the product, as whole percent. */
export function percentOfDay(value: number, reference: number): number {
  return Math.round((value / reference) * 100);
}

/** Grey line under a nutrient row explaining the value in daily terms. */
export function dailyLine(percent: number, what: string): string {
  return `A 100 g portion is ${percent} percent of an adult's daily ${what}.`;
}

/** Same daily line for the per-serving view of the panel. */
export function servingLine(percent: number, what: string): string {
  return `One serving is ${percent} percent of an adult's daily ${what}.`;
}

/**
 * Share of the day at which 100 g of a food is worth calling out. A quarter of
 * a day's allowance in a single 100 g portion is the shared trigger.
 */
const FLAG_AT_PERCENT = 25;
const STRONG_AT_PERCENT = 50;

export interface DietChip {
  key: string;
  label: string;
  icon: NutrientIcon;
  concern: Concern;
}

export interface DietContext {
  chips: DietChip[];
  /** Set when there is not enough label data to judge the product. */
  note?: string;
}

/**
 * Plain-language context chips judged against EU Reference Intakes, in the
 * spirit of "too sweet, too caloric". Additive counts come straight from the
 * score result, so a chip can never disagree with the additive rows.
 */
export function buildDietContext(
  product: Product,
  result: SláinteScoreResult,
): DietContext {
  const n = product.nutriments;
  const chips: DietChip[] = [];

  const total = result.additives.length;
  if (total > 0) {
    const high = result.additives.some((item) => item.concern === "high");
    const moderate = result.additives.some((item) => item.concern === "moderate");
    chips.push({
      key: "additives",
      label: `${total} additive${total === 1 ? "" : "s"}`,
      icon: "additives",
      concern: high ? "high" : moderate ? "moderate" : "low",
    });
  }

  const add = (
    key: string,
    icon: NutrientIcon,
    value: number | undefined,
    reference: number,
    label: string,
  ) => {
    if (typeof value !== "number") return;
    const percent = percentOfDay(value, reference);
    if (percent < FLAG_AT_PERCENT) return;
    chips.push({
      key,
      label,
      icon,
      concern: percent >= STRONG_AT_PERCENT ? "high" : "moderate",
    });
  };

  add("energy", "energy", n.energyKcal100g, REFERENCE_INTAKE.energyKcal, "Too caloric");
  add("sugars", "sugars", n.sugars100g, REFERENCE_INTAKE.sugars, "Too sweet");
  add(
    "saturatedFat",
    "saturatedFat",
    n.saturatedFat100g,
    REFERENCE_INTAKE.saturatedFat,
    "High in saturated fat",
  );
  add("salt", "salt", n.salt100g, REFERENCE_INTAKE.salt, "Too salty");

  const hasNutrition =
    typeof n.energyKcal100g === "number" ||
    typeof n.sugars100g === "number" ||
    typeof n.saturatedFat100g === "number" ||
    typeof n.salt100g === "number";

  if (!hasNutrition && total === 0) {
    return { chips: [], note: "Not enough label data to judge this." };
  }

  if (chips.length === 0) {
    // A product the score itself calls Poor or Bad must not be handed a
    // positive diet claim just because its panel has no loud numbers.
    if (result.score >= GOOD_MIN) {
      chips.push({
        key: "balanced",
        label: "Fits a balanced diet",
        icon: "fibre",
        concern: "none",
      });
    }
  }

  return { chips };
}
