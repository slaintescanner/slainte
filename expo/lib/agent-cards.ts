/** The sums and wording behind the agent's cards, kept apart from the screens so they can be tested. */
import { dayKey } from "./steps-rule";
import type { Workout } from "./workouts";

export type Plan = { name: string; minutes: number; equipment: string; warmup: string | null; exercises: { name: string; sets: number; reps: string; rest: string; cue: string }[] };

/** An ingredient amount for a different number of servings, as a cook would read it: "450 g", "1.5 tbsp", "3". */
export function amountText(quantity: number | null, unit: string, base: number, servings: number): string {
  if (quantity === null) return "";
  const scaled = (quantity * servings) / Math.max(1, base);
  // Grams and millilitres read as whole numbers; spoons and counts keep a half or a quarter.
  const shown = /^(g|ml)$/i.test(unit) ? Math.round(scaled / (scaled >= 100 ? 5 : 1)) * (scaled >= 100 ? 5 : 1) : Math.round(scaled * 4) / 4;
  const number = String(shown).replace(/\.0+$/, "");
  return unit ? `${number} ${unit}` : number;
}

/**
 * What the agent is asked when someone sends a recipe's ingredients to a shop's list: what they still need, in the
 * amounts on screen. How a thing is cut is left out, and so is water.
 */
export function listRequest(title: string, shop: string, ingredients: { name: string; quantity: number | null; unit: string }[], base: number, servings: number): string {
  const wanted = ingredients
    .filter((i) => !/^water$/i.test(i.name.trim()))
    .map((i) => [amountText(i.quantity, i.unit, base, servings), i.name.split(",")[0]?.trim()].filter(Boolean).join(" "));
  return `Add these to my ${shop} list for ${title}: ${wanted.join("; ")}`;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The next days a workout can be saved to, today first. */
export function comingDays(now: Date, count = 7): { key: string; label: string }[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    return { key: dayKey(d), label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` };
  });
}

/** A saved plan in the shape the calendar draws: its own name and exercises. */
export function planWorkout(id: string, plan: Plan): Workout {
  return {
    id,
    name: plan.name,
    tiny: plan.name.length <= 7 ? plan.name : "Agent",
    kind: "conditioning",
    exercises: plan.exercises.map((e) => ({ name: e.name, sets: e.sets, reps: e.reps, ...(e.rest ? { rest: e.rest } : {}), ...(e.cue ? { notes: e.cue } : {}) })),
  };
}

/** What a workout card says under its name. */
export function planLine(plan: Plan, count: number): string {
  return [`${plan.minutes} min`, plan.equipment, `${count} ${count === 1 ? "exercise" : "exercises"}`].filter(Boolean).join(", ");
}
