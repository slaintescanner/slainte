/**
 * Daily calorie and protein targets for the agent. The sums are done here, never by the model:
 * resting energy by the Mifflin-St Jeor equation, activity by the standard multipliers, and
 * protein from the same ranges as the Journal protein calculator.
 */
import {
  calculateProtein,
  MAX_ADULT_KG,
  MIN_ADULT_KG,
  type ProteinGoal,
} from "@/lib/protein-calculator";

export type Sex = "male" | "female";
export type Activity = "sedentary" | "light" | "moderate" | "very";
export type BodyGoal = "lose" | "maintain" | "gain";

export const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
};
/** The lowest daily figure the agent will ever suggest without a clinician. */
export const CALORIE_FLOOR: Record<Sex, number> = { male: 1500, female: 1200 };
const MAX_DEFICIT = 500;
const SURPLUS = 300;

export type TargetInput = {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: BodyGoal;
};
export type Targets =
  | {
      ok: true;
      maintenance: number;
      calories: number;
      proteinMin: number;
      proteinMax: number;
      floored: boolean;
    }
  | { ok: false; reason: "minor" | "range" };

const round50 = (n: number) => Math.round(n / 50) * 50;

export function dailyTargets(input: TargetInput): Targets {
  const { sex, age, heightCm, weightKg, activity, goal } = input;
  if (![age, heightCm, weightKg].every(Number.isFinite)) return { ok: false, reason: "range" };
  if (age < 18) return { ok: false, reason: "minor" };
  if (
    age > 100 ||
    heightCm < 120 ||
    heightCm > 230 ||
    weightKg < MIN_ADULT_KG ||
    weightKg > MAX_ADULT_KG
  )
    return { ok: false, reason: "range" };
  const resting = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "male" ? 5 : -161);
  const burn = resting * ACTIVITY_FACTOR[activity];
  // A loss never asks for more than a fifth off, and never goes under the floor.
  const wanted =
    goal === "lose"
      ? burn - Math.min(MAX_DEFICIT, burn * 0.2)
      : goal === "gain"
        ? burn + SURPLUS
        : burn;
  const floor = CALORIE_FLOOR[sex];
  const calories = Math.max(floor, round50(wanted));
  const proteinGoal: ProteinGoal =
    goal === "lose"
      ? "fatLoss"
      : goal === "gain"
        ? "muscle"
        : activity === "sedentary"
          ? "general"
          : "active";
  const protein = calculateProtein(weightKg, proteinGoal);
  return {
    ok: true,
    maintenance: round50(burn),
    calories,
    proteinMin: protein.minimum,
    proteinMax: protein.maximum,
    floored: goal === "lose" && round50(wanted) < floor,
  };
}

/** What the agent is told, in words it can pass on as they are. */
export function targetsLine(input: TargetInput): string {
  const t = dailyTargets(input);
  if (!t.ok) {
    return t.reason === "minor"
      ? "No target: this person is under 18. Do not give calorie or weight loss numbers. Suggest regular meals and talking to a GP or dietitian."
      : "Those figures are outside what this covers. Ask them to check their age, height in cm and weight in kg.";
  }
  const aim =
    input.goal === "lose"
      ? `About ${t.calories} kcal a day to lose weight steadily, roughly half a kilo a week.${t.floored ? " That is the lowest Sláinte suggests, so the pace will be slower. A GP or dietitian can guide anything lower." : ""}`
      : input.goal === "gain"
        ? `About ${t.calories} kcal a day to gain muscle with regular strength training.`
        : `About ${t.calories} kcal a day to stay the same weight.`;
  return `Maintenance is about ${t.maintenance} kcal a day. ${aim} Protein ${t.proteinMin} to ${t.proteinMax} g a day. These are estimates: give them as a guide, and suggest adjusting after two weeks by what the scales do.`;
}
