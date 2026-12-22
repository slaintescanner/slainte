/**
 * Daily calories, protein, carbs and fat for the phone's calorie and macro calculator.
 * Energy follows the same sums as the agent's daily targets (Mifflin-St Jeor, standard
 * activity multipliers, a loss of at most a fifth and never under the floor), and protein
 * uses the Journal calculator's ranges, so every surface gives one answer. Pure and
 * browser safe, relative imports only, so the phone's copy can be tested against it.
 */
import { calculateProtein, MAX_ADULT_KG, MIN_ADULT_KG, type ProteinGoal } from "./protein-calculator";

export type Sex = "male" | "female";
export type Activity = "sedentary" | "light" | "moderate" | "very";
export type BodyGoal = "lose" | "maintain" | "gain";

export const SEXES: Sex[] = ["female", "male"];
export const ACTIVITY_ORDER: Activity[] = ["sedentary", "light", "moderate", "very"];
export const BODY_GOAL_ORDER: BodyGoal[] = ["lose", "maintain", "gain"];

export const ACTIVITY_FACTOR: Record<Activity, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 };
/** The lowest daily figure suggested without a clinician. */
export const CALORIE_FLOOR: Record<Sex, number> = { male: 1500, female: 1200 };
export const MAX_DEFICIT = 500;
export const SURPLUS = 300;
/** Share of the day's calories that comes from fat. */
export const FAT_SHARE = 0.3;
export const MIN_AGE = 18;
export const MAX_AGE = 100;
export const MIN_HEIGHT_CM = 120;
export const MAX_HEIGHT_CM = 230;

export type MacroInput = { sex: Sex; age: number; heightCm: number; weightKg: number; activity: Activity; goal: BodyGoal; meals?: number };
export type MacroTargets =
  | {
      ok: true;
      maintenance: number;
      calories: number;
      floored: boolean;
      protein: number;
      proteinMin: number;
      proteinMax: number;
      fat: number;
      carbs: number;
      meals: number;
      perMeal: { calories: number; protein: number };
    }
  | { ok: false; reason: "minor" | "range" };

const round50 = (n: number) => Math.round(n / 50) * 50;

export function proteinGoalFor(goal: BodyGoal, activity: Activity): ProteinGoal {
  if (goal === "lose") return "fatLoss";
  if (goal === "gain") return "muscle";
  return activity === "sedentary" ? "general" : "active";
}

export function macroTargets(input: MacroInput): MacroTargets {
  const { sex, age, heightCm, weightKg, activity, goal } = input;
  const meals = input.meals ?? 4;
  if (![age, heightCm, weightKg].every(Number.isFinite)) return { ok: false, reason: "range" };
  if (age < MIN_AGE) return { ok: false, reason: "minor" };
  if (age > MAX_AGE || heightCm < MIN_HEIGHT_CM || heightCm > MAX_HEIGHT_CM || weightKg < MIN_ADULT_KG || weightKg > MAX_ADULT_KG) {
    return { ok: false, reason: "range" };
  }
  const resting = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  const burn = resting * ACTIVITY_FACTOR[activity];
  const wanted = goal === "lose" ? burn - Math.min(MAX_DEFICIT, burn * 0.2) : goal === "gain" ? burn + SURPLUS : burn;
  const floor = CALORIE_FLOOR[sex];
  const calories = Math.max(floor, round50(wanted));
  const protein = calculateProtein(weightKg, proteinGoalFor(goal, activity), meals);
  // Fat takes a fixed share of the calories; carbs get what protein and fat leave.
  const fat = Math.round((calories * FAT_SHARE) / 9);
  const carbs = Math.max(0, Math.round((calories - protein.target * 4 - fat * 9) / 4));
  return {
    ok: true,
    maintenance: round50(burn),
    calories,
    floored: goal === "lose" && round50(wanted) < floor,
    protein: protein.target,
    proteinMin: protein.minimum,
    proteinMax: protein.maximum,
    fat,
    carbs,
    meals,
    perMeal: { calories: Math.round(calories / meals / 10) * 10, protein: protein.perMeal },
  };
}
