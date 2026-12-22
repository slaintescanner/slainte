/**
 * The calorie and macro calculator's sums, for the phone. They mirror
 * src/lib/macro-calculator.ts; macros.test.ts fails when the two drift apart.
 * The screen works the numbers out here at once and the account keeps a copy.
 */
import { calculateProtein, LB_PER_KG, MAX_ADULT_KG, MEAL_OPTIONS, MIN_ADULT_KG, parseWeight, type ProteinGoal, type WeightUnit } from "./protein";

export type Sex = "female" | "male";
export type Activity = "sedentary" | "light" | "moderate" | "very";
export type BodyGoal = "lose" | "maintain" | "gain";
export type HeightUnit = "cm" | "ft";

export const SEXES: Sex[] = ["female", "male"];
export const SEX_LABEL: Record<Sex, string> = { female: "Female", male: "Male" };
export const ACTIVITY_ORDER: Activity[] = ["sedentary", "light", "moderate", "very"];
export const ACTIVITIES: Record<Activity, { label: string; detail: string }> = {
  sedentary: { label: "Mostly sitting", detail: "Desk job, little exercise" },
  light: { label: "Lightly active", detail: "Exercise 1 to 3 days a week" },
  moderate: { label: "Active", detail: "Exercise 3 to 5 days a week" },
  very: { label: "Very active", detail: "Hard exercise most days, or a physical job" },
};
export const BODY_GOAL_ORDER: BodyGoal[] = ["lose", "maintain", "gain"];
export const BODY_GOALS: Record<BodyGoal, string> = { lose: "Lose weight", maintain: "Stay the same weight", gain: "Build muscle" };

export const ACTIVITY_FACTOR: Record<Activity, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 };
export const CALORIE_FLOOR: Record<Sex, number> = { male: 1500, female: 1200 };
const MAX_DEFICIT = 500;
const SURPLUS = 300;
const FAT_SHARE = 0.3;
export const MIN_AGE = 18;
export const MAX_AGE = 100;
export const MIN_HEIGHT_CM = 120;
export const MAX_HEIGHT_CM = 230;
const CM_PER_INCH = 2.54;

export type Details = { sex: Sex; age: number; heightCm: number; weightKg: number; activity: Activity; goal: BodyGoal; meals: number };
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

function proteinGoalFor(goal: BodyGoal, activity: Activity): ProteinGoal {
  if (goal === "lose") return "fatLoss";
  if (goal === "gain") return "muscle";
  return activity === "sedentary" ? "general" : "active";
}

export function macroTargets(input: Omit<Details, "meals"> & { meals?: number }): MacroTargets {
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

export type Parsed<T> = { ok: true; value: T } | { ok: false; message: string };

export const MINOR_MESSAGE = "This calculator is for adults. For anyone under 18, a GP or dietitian is the right guide.";

export function parseAge(raw: string): Parsed<number> {
  const text = raw.trim();
  if (!text) return { ok: false, message: "Enter your age to see your targets." };
  if (!/^\d{1,3}$/.test(text)) return { ok: false, message: "Use a whole number for your age, for example 34." };
  const age = Number(text);
  if (age < MIN_AGE) return { ok: false, message: MINOR_MESSAGE };
  if (age > MAX_AGE) return { ok: false, message: `This calculator covers ages ${MIN_AGE} to ${MAX_AGE}.` };
  return { ok: true, value: age };
}

/** Height as people type it: 178, 178.5, 5'10, 5 10, 5ft 10in. */
export function parseHeight(raw: string, unit: HeightUnit): Parsed<number> {
  const text = raw.trim().toLowerCase().replace(",", ".");
  if (!text) return { ok: false, message: "Enter your height to see your targets." };
  let cm: number;
  if (unit === "cm") {
    const m = /^(\d+(?:\.\d+)?)\s*(?:cm)?$/.exec(text);
    if (!m) return { ok: false, message: "Use numbers only for your height, for example 178." };
    cm = Number(m[1]);
  } else {
    const m = /^(\d)\s*(?:'|ft|feet|foot|\.|\s)?\s*(\d{1,2})?\s*(?:"|''|in|inches)?$/.exec(text);
    const inches = m?.[2] ? Number(m[2]) : 0;
    if (!m || inches > 11) return { ok: false, message: "Type feet then inches, for example 5'10." };
    cm = (Number(m[1]) * 12 + inches) * CM_PER_INCH;
  }
  if (cm < MIN_HEIGHT_CM || cm > MAX_HEIGHT_CM) {
    return { ok: false, message: unit === "cm" ? `Try a height between ${MIN_HEIGHT_CM} and ${MAX_HEIGHT_CM} cm.` : "Try a height between 4'0 and 7'6." };
  }
  return { ok: true, value: Math.round(cm * 10) / 10 };
}

export type MacroPrefs = {
  sex: Sex | null;
  age: string;
  height: string;
  heightUnit: HeightUnit;
  weight: string;
  unit: WeightUnit;
  activity: Activity;
  goal: BodyGoal;
  meals: number;
};
export const DEFAULT_MACRO_PREFS: MacroPrefs = { sex: null, age: "", height: "", heightUnit: "cm", weight: "", unit: "kg", activity: "light", goal: "maintain", meals: 4 };

/** The first thing still missing or wrong, in the order the screen asks, or the details ready to use. */
export function readDetails(p: MacroPrefs): Parsed<Details> {
  if (!p.sex && !p.age.trim() && !p.height.trim() && !p.weight.trim()) return { ok: false, message: "Add your details to see your daily targets." };
  if (!p.sex) return { ok: false, message: "Choose female or male to see your targets." };
  const age = parseAge(p.age);
  if (!age.ok) return age;
  const height = parseHeight(p.height, p.heightUnit);
  if (!height.ok) return height;
  const weight = parseWeight(p.weight, p.unit);
  if (!weight.ok) return { ok: false, message: p.weight.trim() ? weight.message : "Enter your weight to see your targets." };
  return { ok: true, value: { sex: p.sex, age: age.value, heightCm: height.value, weightKg: Math.round(weight.kg * 10) / 10, activity: p.activity, goal: p.goal, meals: p.meals } };
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const oneOf = <T extends string>(list: readonly T[], v: unknown, fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);
const mealsOf = (v: unknown) => (MEAL_OPTIONS.includes(v as 3) ? (v as number) : DEFAULT_MACRO_PREFS.meals);

/** Reads last time's choices, field by field. The older protein calculator's weight and meals carry over. */
export function parseMacroPrefs(raw: string | null, oldProtein: string | null = null): MacroPrefs {
  let v: Record<string, unknown> = {};
  for (const source of [raw, oldProtein]) {
    if (!source) continue;
    try {
      const parsed: unknown = JSON.parse(source);
      if (parsed && typeof parsed === "object") {
        v = parsed as Record<string, unknown>;
        break;
      }
    } catch {
      // Unreadable saved choices fall back to the defaults.
    }
  }
  return {
    sex: v["sex"] === "female" || v["sex"] === "male" ? v["sex"] : null,
    age: text(v["age"], 3),
    height: text(v["height"], 8),
    heightUnit: v["heightUnit"] === "ft" ? "ft" : "cm",
    weight: text(v["weight"], 8),
    unit: v["unit"] === "lb" ? "lb" : "kg",
    activity: oneOf(ACTIVITY_ORDER, v["activity"], DEFAULT_MACRO_PREFS.activity),
    goal: oneOf(BODY_GOAL_ORDER, v["goal"], DEFAULT_MACRO_PREFS.goal),
    meals: mealsOf(v["meals"]),
  };
}

/** Details kept on the account, as the screen's fields. Anything unrecognised gives nothing. */
export function prefsFromAccount(d: { sex: string; age: number; heightCm: number; weightKg: number; activity: string; goal: string; meals: number }): MacroPrefs | null {
  if (!SEXES.includes(d.sex as Sex) || !ACTIVITY_ORDER.includes(d.activity as Activity) || !BODY_GOAL_ORDER.includes(d.goal as BodyGoal)) return null;
  return {
    sex: d.sex as Sex,
    age: String(d.age),
    height: String(d.heightCm),
    heightUnit: "cm",
    weight: String(d.weightKg),
    unit: "kg",
    activity: d.activity as Activity,
    goal: d.goal as BodyGoal,
    meals: mealsOf(d.meals),
  };
}

export { LB_PER_KG };
