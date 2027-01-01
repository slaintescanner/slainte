/** The training calendar's day sums, kept apart from the screen so they can be tested. */
import { dayKey } from "./steps-rule";

export type GridDay = { key: string; day: number; inMonth: boolean };

/** The weeks a month page shows, Monday first, padded with the days either side. `month` is 0 to 11. */
export function monthGrid(year: number, month: number): GridDay[][] {
  const first = new Date(year, month, 1);
  // getDay(): Sunday is 0, so Monday-first puts Sunday last.
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const weeks: GridDay[][] = [];
  for (let i = 0; i < Math.ceil((lead + days) / 7) * 7; i++) {
    const date = new Date(year, month, 1 - lead + i);
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1]?.push({ key: dayKey(date), day: date.getDate(), inMonth: date.getMonth() === month });
  }
  return weeks;
}

/** Moves a page on or back by whole months. */
export function shiftMonth(year: number, month: number, by: number) {
  const d = new Date(year, month + by, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/** A step count short enough for a calendar cell: 850, 8.2k, 12k. */
export function shortSteps(steps: number): string {
  if (steps < 1000) return String(Math.max(0, Math.floor(steps)));
  if (steps < 10000) return `${Math.floor(steps / 100) / 10}k`.replace(".0k", "k");
  return `${Math.floor(steps / 1000)}k`;
}

/** The start and end of each of the last `count` days up to now, newest first; today ends now. */
export function recentDays(now: Date, count: number): { key: string; from: Date; to: Date }[] {
  return Array.from({ length: count }, (_, i) => {
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const to = i === 0 ? now : new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
    return { key: dayKey(from), from, to };
  });
}

/** Keeps the higher count for a day, since a later read of the same day can only have more steps. */
export function mergeStepDays(saved: Record<string, number>, read: Record<string, number>, keep = 400): Record<string, number> {
  const all: Record<string, number> = { ...saved };
  for (const [day, steps] of Object.entries(read)) all[day] = Math.max(all[day] ?? 0, Math.floor(steps));
  return Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, keep));
}

export function parseStepDays(raw: string | null): Record<string, number> {
  if (!raw) return {};
  try {
    const v: unknown = JSON.parse(raw);
    if (!v || typeof v !== "object") return {};
    return Object.fromEntries(Object.entries(v).filter(([k, n]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof n === "number" && n >= 0)) as Record<string, number>;
  } catch {
    return {};
  }
}

/** The last seven days that have a count, newest first, with the goal: what the agent is sent. Undefined when there are none. */
export function weekOfSteps(days: Record<string, number>, goal: number, now: Date): { goal: number; days: { day: string; steps: number }[] } | undefined {
  const week = recentDays(now, 7).flatMap(({ key }) => {
    const steps = days[key];
    return steps === undefined ? [] : [{ day: key, steps: Math.floor(steps) }];
  });
  return week.length > 0 ? { goal, days: week } : undefined;
}
