/** The step counter's sums, kept apart from the sensor so they can be tested. */

export const STEP_GOALS = [5000, 7500, 10000, 12500] as const;
export const DEFAULT_GOAL = 10000;

export function parseGoal(raw: string | null): number {
  const n = Number(raw);
  return (STEP_GOALS as readonly number[]).includes(n) ? n : DEFAULT_GOAL;
}

/** The local calendar day, so a tally never carries past midnight. */
export function dayKey(date: Date) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export type Tally = { day: string; steps: number };

export function parseTally(raw: string | null): Tally | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { day?: unknown; steps?: unknown };
    return typeof v.day === "string" && typeof v.steps === "number" && v.steps >= 0 ? { day: v.day, steps: Math.floor(v.steps) } : null;
  } catch {
    return null;
  }
}

/** What an earlier visit today already counted; yesterday's tally starts again at zero. */
export function carriedSteps(saved: Tally | null, today: string) {
  return saved && saved.day === today ? saved.steps : 0;
}

/** How far round the ring: 0 to 1. */
export function progress(steps: number, goal: number) {
  return goal > 0 ? Math.max(0, Math.min(1, steps / goal)) : 0;
}

// An average adult walking stride, so the distance is a rough guide and is labelled "about".
const METRES_PER_STEP = 0.762;

export function roughKm(steps: number) {
  return Math.round((steps * METRES_PER_STEP) / 100) / 10;
}
