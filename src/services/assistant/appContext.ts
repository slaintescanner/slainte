/**
 * What the rest of the app already holds about a person, written out for the agent so its answers
 * use their real calculator result, steps, workouts, walks and list instead of asking or guessing.
 * Pure: every figure here was worked out or counted by the app, never by the model.
 */
export type SentSteps = { goal: number; days: { day: string; steps: number }[] };

export type AppFacts = {
  /** Today in Ireland, YYYY-MM-DD. */
  today: string;
  targets: {
    sex: string;
    age: number;
    heightCm: number;
    weightKg: number;
    activity: string;
    goal: string;
    meals: number;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  } | null;
  workouts: { day: string; workout: string; status: string }[];
  walks: { day: string; distanceM: number; durationS: number }[];
  lists: { shopName: string; waiting: number }[];
  steps: SentSteps | null;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ACTIVITY: Record<string, string> = { sedentary: "mostly sitting", light: "lightly active", moderate: "moderately active", very: "very active" };
const GOAL: Record<string, string> = { lose: "lose weight", maintain: "stay the same weight", gain: "build muscle" };

const count = (n: number) => Math.round(n).toLocaleString("en-IE");

/** "Fri 1 Jan" for a YYYY-MM-DD day, with today and yesterday named. */
export function dayLabel(day: string, today: string): string {
  if (day === today) return "Today";
  const at = new Date(`${day}T12:00:00Z`);
  const now = new Date(`${today}T12:00:00Z`);
  const apart = Math.round((at.getTime() - now.getTime()) / 86_400_000);
  if (apart === -1) return "Yesterday";
  if (apart === 1) return "Tomorrow";
  return new Intl.DateTimeFormat("en-IE", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(at);
}

/** The steps a phone sent, cleaned: real days only, none in the future, newest first, a week at most. */
export function cleanSteps(sent: SentSteps | null | undefined, today: string): SentSteps | null {
  if (!sent) return null;
  const seen = new Set<string>();
  const days = sent.days
    .filter((d) => DAY.test(d.day) && d.day <= today && Number.isFinite(d.steps) && d.steps >= 0 && !seen.has(d.day) && seen.add(d.day))
    .map((d) => ({ day: d.day, steps: Math.floor(d.steps) }))
    .sort((a, b) => (a.day < b.day ? 1 : -1))
    .slice(0, 7);
  if (days.length === 0) return null;
  return { goal: Number.isFinite(sent.goal) && sent.goal > 0 ? Math.floor(sent.goal) : 0, days };
}

function stepLines(steps: SentSteps | null, today: string): string[] {
  if (!steps) return ["Steps: none from their phone with this message. The Step counter is under Member tools on Account."];
  const goal = steps.goal > 0 ? steps.goal : null;
  const now = steps.days.find((d) => d.day === today);
  const lines: string[] = [];
  if (now) {
    const left = goal === null ? "" : now.steps >= goal ? `, past their goal of ${count(goal)}` : `, ${count(goal - now.steps)} short of their goal of ${count(goal)}`;
    lines.push(`Steps today so far: ${count(now.steps)}${left}.`);
  } else {
    lines.push(`Steps today: not counted yet${goal === null ? "" : ` (goal ${count(goal)})`}.`);
  }
  const earlier = steps.days.filter((d) => d.day !== today);
  if (earlier.length > 0) {
    lines.push(`Earlier days: ${earlier.map((d) => `${dayLabel(d.day, today)} ${count(d.steps)}`).join(", ")}.`);
    const average = earlier.reduce((sum, d) => sum + d.steps, 0) / earlier.length;
    lines.push(`Average over those ${earlier.length} ${earlier.length === 1 ? "day" : "days"}: ${count(average)} a day.`);
  }
  return lines;
}

/** The block the agent reads. Every part says plainly when the app holds nothing, so it never invents one. */
export function appContext(facts: AppFacts): string {
  const { today } = facts;
  const lines: string[] = [`Today is ${dayLabel(today, "")} (${today}).`];

  const t = facts.targets;
  if (t) {
    lines.push(
      `Protein calculator result (theirs, worked out by the app): ${count(t.calories)} kcal, ${t.proteinG} g protein, ${t.carbsG} g carbs and ${t.fatG} g fat a day, to ${GOAL[t.goal] ?? t.goal}.`,
      `Over ${t.meals} meals that is about ${count(t.calories / t.meals)} kcal and ${Math.round(t.proteinG / t.meals)} g protein a meal.`,
      `The details behind it: ${t.sex}, ${t.age}, ${t.heightCm} cm, ${t.weightKg} kg, ${ACTIVITY[t.activity] ?? t.activity}.`,
    );
  } else {
    lines.push("Protein calculator: not filled in yet. It is under Member tools on Account.");
  }

  lines.push(...stepLines(facts.steps, today));

  if (facts.workouts.length > 0) {
    lines.push("Training calendar, last week to the next two:");
    for (const w of facts.workouts) lines.push(`- ${dayLabel(w.day, today)}: ${w.workout} (${w.status === "completed" ? "done" : w.status})`);
    const done = facts.workouts.filter((w) => w.status === "completed" && w.day <= today).length;
    lines.push(`Sessions done in the last 7 days: ${done}.`);
  } else {
    lines.push("Training calendar: nothing on it for last week or the next two.");
  }

  if (facts.walks.length > 0) {
    const km = facts.walks.reduce((sum, w) => sum + w.distanceM, 0) / 1000;
    const last = facts.walks[0];
    lines.push(
      `Recorded walks in the last 14 days: ${facts.walks.length}, ${km.toFixed(1)} km in all.${last ? ` The latest: ${dayLabel(last.day, today)}, ${(last.distanceM / 1000).toFixed(1)} km in ${Math.round(last.durationS / 60)} minutes.` : ""}`,
    );
  }

  for (const l of facts.lists) lines.push(`${l.shopName} shopping list: ${l.waiting} ${l.waiting === 1 ? "item" : "items"} waiting.`);

  return `From the rest of the app, for this person:\n${lines.join("\n")}`;
}

/** How the agent uses the block above. Shared by both sets of rules. */
export const APP_RULES = `Using the rest of the app
- "From the rest of the app" below holds this person's own Protein calculator result, steps, training calendar, walks and shopping list. Those figures are real and current. Use the exact numbers, and never ask for something that is there or say you cannot see it.
- When they have a calculator result, those are their calories, protein, carbs and fat. Quote them as they are. Call daily_targets only when there is no result, or when they give different details or ask about a different goal.
- Join things up without being asked: set a meal, recipe or shopping list against their daily calories and protein per meal, say how today's steps sit against their goal and how far is left, fit a new session around what is already on the calendar, and name the scan of theirs that helps or hurts the goal.
- Answer with what to do next, as actual steps with amounts and times: what to eat, how far to walk, which session, in that order of usefulness. Three or four lines, not a lecture.
- Never work out calories burned from steps, walks or workouts, and never turn steps into a distance. Give the counts as they are.
- Where a part says the app holds nothing yet, carry on with what you have and add where to set it up in one short clause.`;
