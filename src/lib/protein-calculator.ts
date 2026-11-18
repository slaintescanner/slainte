/**
 * Protein calculator for the Journal protein guide. Pure and browser safe so
 * the page, its tables and its tests all use the same numbers.
 */

export type ProteinGoal = "general" | "active" | "muscle" | "fatLoss";
export type WeightUnit = "kg" | "lb";

export const LB_PER_KG = 2.20462;
/** Sensible adult range, checked in kilograms whatever unit was typed. */
export const MIN_ADULT_KG = 30;
export const MAX_ADULT_KG = 250;

export const GOALS: Record<
  ProteinGoal,
  { label: string; body: string; min: number; max: number; note?: string }
> = {
  general: {
    label: "General health",
    body: "Maintain a healthy everyday protein intake.",
    min: 0.83,
    max: 1.2,
  },
  active: {
    label: "Stay active / maintain muscle",
    body: "For people exercising regularly who want to maintain muscle.",
    min: 1.2,
    max: 1.6,
  },
  muscle: {
    label: "Build muscle",
    body: "For regular resistance training and muscle growth.",
    min: 1.6,
    max: 2.0,
  },
  fatLoss: {
    label: "Lose fat, keep muscle",
    body: "For people dieting while resistance training and trying to retain lean mass.",
    min: 1.6,
    max: 2.2,
    note: "Fat loss still requires an appropriate overall energy intake.",
  },
};

export const GOAL_ORDER: ProteinGoal[] = ["general", "active", "muscle", "fatLoss"];
export const MEAL_OPTIONS = [3, 4, 5] as const;

export type WeightCheck =
  | { ok: true; kg: number }
  | { ok: false; reason: "empty" | "notNumber" | "tooLow" | "tooHigh"; message: string };

/** Turns what the person typed into kilograms, with a friendly message when it can't be used. */
export function parseWeight(raw: string, unit: WeightUnit): WeightCheck {
  const text = raw.trim().replace(",", ".");
  if (!text) return { ok: false, reason: "empty", message: "Enter your weight to see your range." };
  if (!/^\d+(\.\d+)?$/.test(text)) {
    return { ok: false, reason: "notNumber", message: "Use numbers only, for example 72." };
  }
  const value = Number(text);
  const kg = unit === "lb" ? value / LB_PER_KG : value;
  if (kg < MIN_ADULT_KG) {
    const floor = unit === "lb" ? `${Math.round(MIN_ADULT_KG * LB_PER_KG)} lb` : `${MIN_ADULT_KG} kg`;
    return { ok: false, reason: "tooLow", message: `That looks low for an adult. Try a weight above ${floor}.` };
  }
  if (kg > MAX_ADULT_KG) {
    const ceiling = unit === "lb" ? `${Math.round(MAX_ADULT_KG * LB_PER_KG)} lb` : `${MAX_ADULT_KG} kg`;
    return { ok: false, reason: "tooHigh", message: `That looks higher than this calculator covers. Try a weight under ${ceiling}.` };
  }
  return { ok: true, kg };
}

export type ProteinResult = {
  minimum: number;
  maximum: number;
  target: number;
  perMeal: number;
  meals: number;
};

/** Daily range, practical midpoint and rough per-meal amount, all rounded to whole grams. */
export function calculateProtein(weightKg: number, goal: ProteinGoal, meals = 4): ProteinResult {
  const { min, max } = GOALS[goal];
  const low = weightKg * min;
  const high = weightKg * max;
  const middle = (low + high) / 2;
  return {
    minimum: Math.round(low),
    maximum: Math.round(high),
    target: Math.round(middle),
    perMeal: Math.round(middle / meals),
    meals,
  };
}

/** Rows for the body-weight table, computed rather than typed so they cannot drift. */
export function rangeRows(goal: ProteinGoal, weights: number[]) {
  return weights.map((kg) => {
    const { minimum, maximum } = calculateProtein(kg, goal);
    return { kg, minimum, maximum };
  });
}

/** A real day of food reaching about 120 g of protein, from label figures checked on Tesco Ireland. */
export type DayFood = { food: string; amount: string; protein: number; source: string };
export type DayMeal = { meal: string; dish: string; foods: DayFood[] };

const per100 = (value: number, grams: number) => Math.round(value * grams) / 100;

export const PROTEIN_DAY: DayMeal[] = [
  {
    meal: "Breakfast",
    dish: "Protein yoghurt with porridge oats",
    foods: [
      { food: "Glenisk Natural Fat Free Protein Yoghurt", amount: "200g", protein: per100(10, 200), source: "https://www.tesco.ie/shop/en-IE/products/288138287" },
      { food: "Flahavan's Organic Porridge Oats", amount: "40g dry", protein: 4.5, source: "https://www.tesco.ie/shop/en-IE/products/251980520" },
    ],
  },
  {
    meal: "Lunch",
    dish: "Chicken and chickpea salad",
    foods: [
      { food: "Tesco Irish Chicken Breast Fillets", amount: "150g raw", protein: per100(24, 150), source: "https://www.tesco.ie/shop/en-IE/products/314095625" },
      { food: "Tesco Chickpeas in Water", amount: "120g drained", protein: 9.4, source: "https://www.tesco.ie/shop/en-IE/products/262490576" },
    ],
  },
  {
    meal: "Snack",
    dish: "Cottage cheese and a glass of milk",
    foods: [
      { food: "Glenisk Luxury High Protein Cottage Cheese", amount: "150g", protein: per100(12.6, 150), source: "https://www.tesco.ie/shop/en-IE/products/323931441" },
      { food: "Avonmore Fresh Whole Milk", amount: "200ml", protein: per100(3.4, 200), source: "https://www.tesco.ie/shop/en-IE/products/250004452" },
    ],
  },
  {
    meal: "Dinner",
    dish: "Salmon with potatoes and greens",
    foods: [
      { food: "Good's of Cork Irish Organic Salmon", amount: "110g raw (half the pack)", protein: per100(22.1, 110), source: "https://www.tesco.ie/shop/en-IE/products/310151986" },
    ],
  },
];

export const mealProtein = (meal: DayMeal) => Math.round(meal.foods.reduce((sum, f) => sum + f.protein, 0) * 10) / 10;
export const dayProtein = (day: DayMeal[]) => Math.round(day.reduce((sum, m) => sum + mealProtein(m), 0) * 10) / 10;
