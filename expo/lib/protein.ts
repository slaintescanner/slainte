/**
 * The site's protein calculator, for the phone. The ranges and rounding mirror
 * src/lib/protein-calculator.ts; protein.test.ts fails when the two drift apart.
 * Everything runs on the phone: body weight is never sent anywhere.
 */

export type ProteinGoal = "general" | "active" | "muscle" | "fatLoss";
export type WeightUnit = "kg" | "lb";

export const LB_PER_KG = 2.20462;
export const MIN_ADULT_KG = 30;
export const MAX_ADULT_KG = 250;

export const GOALS: Record<ProteinGoal, { label: string; min: number; max: number }> = {
  general: { label: "General health", min: 0.83, max: 1.2 },
  active: { label: "Stay active / maintain muscle", min: 1.2, max: 1.6 },
  muscle: { label: "Build muscle", min: 1.6, max: 2.0 },
  fatLoss: { label: "Lose fat, keep muscle", min: 1.6, max: 2.2 },
};

export const GOAL_ORDER: ProteinGoal[] = ["general", "active", "muscle", "fatLoss"];
export const MEAL_OPTIONS = [3, 4, 5] as const;

export type WeightCheck = { ok: true; kg: number } | { ok: false; message: string };

/** Turns what the person typed into kilograms, with a friendly message when it can't be used. */
export function parseWeight(raw: string, unit: WeightUnit): WeightCheck {
  const text = raw.trim().replace(",", ".");
  if (!text) return { ok: false, message: "Enter your weight to see your range." };
  if (!/^\d+(\.\d+)?$/.test(text)) return { ok: false, message: "Use numbers only, for example 72." };
  const value = Number(text);
  const kg = unit === "lb" ? value / LB_PER_KG : value;
  if (kg < MIN_ADULT_KG) {
    const floor = unit === "lb" ? `${Math.round(MIN_ADULT_KG * LB_PER_KG)} lb` : `${MIN_ADULT_KG} kg`;
    return { ok: false, message: `That looks low for an adult. Try a weight above ${floor}.` };
  }
  if (kg > MAX_ADULT_KG) {
    const ceiling = unit === "lb" ? `${Math.round(MAX_ADULT_KG * LB_PER_KG)} lb` : `${MAX_ADULT_KG} kg`;
    return { ok: false, message: `That looks higher than this calculator covers. Try a weight under ${ceiling}.` };
  }
  return { ok: true, kg };
}

/** Daily range, practical midpoint and rough per-meal amount, all rounded to whole grams. */
export function calculateProtein(weightKg: number, goal: ProteinGoal, meals = 4) {
  const { min, max } = GOALS[goal];
  const low = weightKg * min;
  const high = weightKg * max;
  const middle = (low + high) / 2;
  return { minimum: Math.round(low), maximum: Math.round(high), target: Math.round(middle), perMeal: Math.round(middle / meals), meals };
}

/** Protein per 100 g from the pack labels the site's worked day uses (PROTEIN_DAY in the site's calculator). */
export const MEAL_FOODS = [
  { food: "Chicken breast, raw", per100: 24 },
  { food: "Salmon, raw", per100: 22.1 },
  { food: "Cottage cheese", per100: 12.6 },
] as const;

/** How much of a food carries that much protein, to the nearest 10 g. */
export function gramsFor(protein: number, per100: number) {
  return Math.round((protein / per100) * 10) * 10;
}

export type ProteinPrefs = { weight: string; unit: WeightUnit; goal: ProteinGoal; meals: number };
export const DEFAULT_PREFS: ProteinPrefs = { weight: "", unit: "kg", goal: "active", meals: 4 };

/** Reads what was saved last time, falling back field by field. */
export function parsePrefs(raw: string | null): ProteinPrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const v = JSON.parse(raw) as Partial<Record<keyof ProteinPrefs, unknown>>;
    return {
      weight: typeof v.weight === "string" ? v.weight.slice(0, 8) : DEFAULT_PREFS.weight,
      unit: v.unit === "lb" ? "lb" : "kg",
      goal: GOAL_ORDER.includes(v.goal as ProteinGoal) ? (v.goal as ProteinGoal) : DEFAULT_PREFS.goal,
      meals: MEAL_OPTIONS.includes(v.meals as 3) ? (v.meals as number) : DEFAULT_PREFS.meals,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}
