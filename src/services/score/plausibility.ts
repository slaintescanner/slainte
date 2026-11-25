/**
 * Plausibility checks on incoming nutrition data.
 *
 * The open databases are crowd sourced, so a pack now and then arrives with a
 * figure typed into the wrong field. The Kinetica High Protein Milkshake is the
 * clearest example: its record lists 0 g protein and 7.6 g salt per 100 ml, a
 * salt level no drink can have. Sláinte never guesses a replacement number; a
 * value that cannot be true is treated as missing, and the reason is recorded so
 * the product page can say the score is provisional.
 */

import type { Nutriments } from "@/services/products/types";
import { SEASONING_PATTERN } from "./thresholds";

/** Products genuinely sold at salt levels above the general ceiling. */
const SALT_HEAVY_PATTERN =
  /soy sauce|\btamari\b|fish sauce|worcester|stock|broth|bouillon|yeast extract|marmite|bovril|\bmiso\b|curry paste|chilli paste|chili paste|\bgochujang\b|\bharissa\b|shrimp paste|baking (powder|soda)|bicarbonate/i;

/** Above this per 100 g/ml salt is impossible outside seasonings and the like. */
const SALT_CEILING = 6;
/** No food carries more than this many kcal per 100 g (pure fat is ~900). */
const ENERGY_CEILING = 950;

export interface NutrimentCheck {
  nutriments: Nutriments;
  /** Plain language reasons, one per suppressed field. Empty when all is well. */
  issues: string[];
}

type NumericKey = Extract<
  keyof Nutriments,
  | "energyKcal100g"
  | "sugars100g"
  | "saturatedFat100g"
  | "salt100g"
  | "fibre100g"
  | "protein100g"
  | "fat100g"
  | "fruitVegetablePulse100g"
>;

const GRAM_KEYS: NumericKey[] = [
  "sugars100g",
  "saturatedFat100g",
  "salt100g",
  "fibre100g",
  "protein100g",
  "fat100g",
  "fruitVegetablePulse100g",
];

function num(value: number | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/**
 * Returns a copy of the nutriments with any impossible field removed, plus the
 * reasons. Pure: no network, no side effects.
 */
export function checkNutriments(input: {
  name?: string | undefined;
  brand?: string | undefined;
  category?: string | undefined;
  nutriments: Nutriments;
  /** Salt was read from a confirmed pack photo, so a high figure is real. */
  saltConfirmed?: boolean;
}): NutrimentCheck {
  const nutriments: Nutriments = { ...input.nutriments };
  const issues: string[] = [];
  const text = `${input.name ?? ""} ${input.brand ?? ""} ${input.category ?? ""}`;
  const saltAllowed = SEASONING_PATTERN.test(text) || SALT_HEAVY_PATTERN.test(text) || input.saltConfirmed === true;

  const drop = (key: NumericKey, reason: string) => {
    if (nutriments[key] === undefined) return;
    delete nutriments[key];
    issues.push(reason);
  };

  // Nothing can be negative, and no gram figure can exceed 100 g per 100 g.
  for (const key of GRAM_KEYS) {
    const value = num(nutriments[key]);
    if (value === undefined) continue;
    if (value < 0 || value > 100) drop(key, `the listed ${label(key)} figure is impossible`);
  }

  const energy = num(nutriments.energyKcal100g);
  if (energy !== undefined && (energy < 0 || energy > ENERGY_CEILING)) {
    drop("energyKcal100g", "the listed calorie figure is impossible");
  }

  // Salt: the classic mis-typed field. Seasonings and soy sauces are exempt.
  const salt = num(nutriments.salt100g);
  const saltSuspect = salt !== undefined && salt > SALT_CEILING && !saltAllowed;
  if (saltSuspect) drop("salt100g", "the listed salt figure is too high to be real");

  // Saturated fat cannot exceed total fat.
  const fat = num(nutriments.fat100g);
  const satFat = num(nutriments.saturatedFat100g);
  if (fat !== undefined && satFat !== undefined && satFat > fat + 0.1) {
    drop("saturatedFat100g", "the saturated fat figure is higher than the total fat");
  }

  // Sugars cannot exceed the fat plus sugar total of the pack either way round;
  // the only cross-check available here is against the energy figure below.
  const lowerBoundKcal =
    9 * (num(nutriments.fat100g) ?? 0) +
    4 * ((num(nutriments.protein100g) ?? 0) + (num(nutriments.sugars100g) ?? 0));
  const remainingEnergy = num(nutriments.energyKcal100g);
  if (remainingEnergy !== undefined && lowerBoundKcal > remainingEnergy * 1.35 + 15) {
    drop("energyKcal100g", "the calorie figure does not match the rest of the panel");
  }

  // The swap case: an impossible salt figure next to a zero or missing protein
  // figure almost always means the protein value was typed into the salt field.
  // Sláinte does not move it across — that would be a guess — but it stops
  // trusting the zero.
  if (saltSuspect && (num(nutriments.protein100g) ?? 0) === 0) {
    if (nutriments.protein100g !== undefined) {
      delete nutriments.protein100g;
      issues.push("the protein figure looks like it was entered in the wrong field");
    }
  }

  return { nutriments, issues };
}

function label(key: NumericKey): string {
  switch (key) {
    case "energyKcal100g":
      return "calorie";
    case "sugars100g":
      return "sugar";
    case "saturatedFat100g":
      return "saturated fat";
    case "salt100g":
      return "salt";
    case "fibre100g":
      return "fibre";
    case "protein100g":
      return "protein";
    case "fat100g":
      return "fat";
    default:
      return "fruit and vegetable";
  }
}
