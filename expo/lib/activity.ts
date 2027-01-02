/** The kinds of training the calendar colours: one colour and one icon each, shared by the month, the day and the stats. */
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type Activity = "strength" | "cardio" | "cycling" | "running" | "walking" | "mobility" | "sport" | "rest" | "other";

type Look = {
  label: string;
  /** The disc behind the icon. */
  color: string;
  /** Text in this colour on a light tint, and on a dark one. */
  ink: string;
  inkDark: string;
  symbol: SFSymbol;
  android: AndroidSymbol;
};

export const ACTIVITIES: Record<Activity, Look> = {
  strength: { label: "Strength", color: "#4b7bf5", ink: "#2450c4", inkDark: "#9db8ff", symbol: "dumbbell.fill", android: "fitness_center" },
  cardio: { label: "Cardio", color: "#ff3b5c", ink: "#c2183c", inkDark: "#ff94a6", symbol: "heart.fill", android: "favorite" },
  cycling: { label: "Cycling", color: "#34c759", ink: "#177a33", inkDark: "#7fe09a", symbol: "figure.outdoor.cycle", android: "directions_bike" },
  running: { label: "Running", color: "#ff9500", ink: "#9c5200", inkDark: "#ffbd6b", symbol: "figure.run", android: "directions_run" },
  walking: { label: "Walking", color: "#af52de", ink: "#7a2aa8", inkDark: "#dba6f7", symbol: "figure.walk", android: "directions_walk" },
  mobility: { label: "Mobility", color: "#00c7be", ink: "#067a75", inkDark: "#6fe3dd", symbol: "figure.mind.and.body", android: "self_improvement" },
  sport: { label: "Sport", color: "#ff6b35", ink: "#b03f0c", inkDark: "#ffa885", symbol: "basketball.fill", android: "sports_basketball" },
  rest: { label: "Rest", color: "#8e8e93", ink: "#5b5b61", inkDark: "#c3c3c8", symbol: "moon.zzz.fill", android: "bedtime" },
  other: { label: "Other", color: "#8e8e93", ink: "#5b5b61", inkDark: "#c3c3c8", symbol: "ellipsis", android: "more_horiz" },
};

/** The icon on a solid disc. */
export const ON_ACTIVITY = "#ffffff";

/** A colour at a low strength, for the wash behind a day: "#4b7bf5" becomes "#4b7bf526". */
export const wash = (hex: string) => `${hex}26`;

const BY_ID: Record<string, Activity> = {
  "upper-1": "strength",
  "upper-2": "strength",
  "lower-1": "strength",
  "lower-2": "strength",
  rest: "rest",
  "assault-bike": "cycling",
  cycle: "cycling",
  hiit: "cardio",
  stretch: "mobility",
  run: "running",
  "run-5k": "walking",
  "steps-10k": "walking",
  walk: "walking",
  sport: "sport",
};

const BY_NAME: [RegExp, Activity][] = [
  [/\b(rest|recovery day)\b/, "rest"],
  [/\b(stretch\w*|mobility|yoga|pilates)\b/, "mobility"],
  [/\b(cycl\w*|bike|spin\w*)\b/, "cycling"],
  [/\b(run\w*|jog\w*|sprint\w*)\b/, "running"],
  [/\b(walk\w*|steps|hike|hiking)\b/, "walking"],
  [/\b(hiit|cardio|conditioning|circuit|row\w*|swim\w*)\b/, "cardio"],
  [/\b(football|soccer|gaa|hurling|camogie|rugby|tennis|padel|golf|basketball|match)\b/, "sport"],
];

/** The kind of training a workout is: a loaded one by its id, one written for the person by its name, and a list of sets as strength. */
export function activityOf(workout: { id: string; name: string; exercises: readonly unknown[] }): Activity {
  const known = BY_ID[workout.id];
  if (known) return known;
  const name = workout.name.toLowerCase();
  for (const [pattern, activity] of BY_NAME) if (pattern.test(name)) return activity;
  return workout.exercises.length > 0 ? "strength" : "other";
}

export type StatEntry = { day: string; status: string; activity: Activity };
export type MonthStats = { done: number; planned: number; skipped: number; daysTrained: number; byActivity: { activity: Activity; count: number; done: number }[] };

/** One month's sums. `month` is "2027-01"; rest days are shown but never counted as training. */
export function monthStats(entries: readonly StatEntry[], month: string): MonthStats {
  const inMonth = entries.filter((e) => e.day.startsWith(`${month}-`));
  const training = inMonth.filter((e) => e.activity !== "rest");
  const counts = new Map<Activity, { count: number; done: number }>();
  for (const e of inMonth) {
    if (e.status === "skipped") continue;
    const held = counts.get(e.activity) ?? { count: 0, done: 0 };
    counts.set(e.activity, { count: held.count + 1, done: held.done + (e.status === "completed" ? 1 : 0) });
  }
  const done = training.filter((e) => e.status === "completed");
  return {
    done: done.length,
    planned: training.filter((e) => e.status === "planned").length,
    skipped: training.filter((e) => e.status === "skipped").length,
    daysTrained: new Set(done.map((e) => e.day)).size,
    byActivity: [...counts].map(([activity, n]) => ({ activity, ...n })).sort((a, b) => b.count - a.count || a.activity.localeCompare(b.activity)),
  };
}
