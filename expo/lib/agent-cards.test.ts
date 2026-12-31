import { expect, test } from "bun:test";

import { amountText, comingDays, planLine, planWorkout } from "./agent-cards";

test("ingredient amounts scale with the servings chosen", () => {
  expect(amountText(300, "g", 2, 4)).toBe("600 g");
  expect(amountText(1, "tbsp", 2, 3)).toBe("1.5 tbsp");
  expect(amountText(2, "", 2, 1)).toBe("1");
  expect(amountText(null, "", 2, 4)).toBe("");
});

test("a workout can be saved to today or any of the next six days", () => {
  const days = comingDays(new Date(2026, 11, 31, 9));
  expect(days.map((d) => d.label)).toEqual(["Today", "Tomorrow", "Sat 2 Jan", "Sun 3 Jan", "Mon 4 Jan", "Tue 5 Jan", "Wed 6 Jan"]);
  expect(days[0]?.key).toBe("2026-12-31");
  expect(days[1]?.key).toBe("2027-01-01");
});

test("a saved plan shows on the calendar with its own name and exercises", () => {
  const plan = { name: "30 minute full body", minutes: 30, equipment: "Dumbbells", warmup: null, exercises: [{ name: "Goblet squat", sets: 3, reps: "10", rest: "45 seconds", cue: "Chest up" }] };
  const w = planWorkout("agent", plan);
  expect(w.name).toBe("30 minute full body");
  expect(w.exercises[0]).toEqual({ name: "Goblet squat", sets: 3, reps: "10", rest: "45 seconds", notes: "Chest up" });
  expect(planLine(plan, 1)).toBe("30 min, Dumbbells, 1 exercise");
});
