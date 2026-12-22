import { expect, test } from "bun:test";

import { carriedSteps, dayKey, parseGoal, parseTally, progress, roughKm } from "./steps-rule";

test("the goal starts at 10,000 steps and only takes offered goals", () => {
  expect(parseGoal(null)).toBe(10000);
  expect(parseGoal("7500")).toBe(7500);
  expect(parseGoal("123")).toBe(10000);
});

test("steps counted earlier today carry on, yesterday's do not", () => {
  const today = dayKey(new Date(2026, 11, 22, 15));
  expect(today).toBe("2026-12-22");
  expect(carriedSteps({ day: today, steps: 3200 }, today)).toBe(3200);
  expect(carriedSteps({ day: "2026-12-21", steps: 9000 }, today)).toBe(0);
  expect(carriedSteps(parseTally("broken"), today)).toBe(0);
});

test("the ring fills to the goal and no further", () => {
  expect(progress(5000, 10000)).toBe(0.5);
  expect(progress(14000, 10000)).toBe(1);
  expect(roughKm(10000)).toBe(7.6);
});
