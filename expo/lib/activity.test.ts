import { expect, test } from "bun:test";

import { ACTIVITIES, activityOf, monthStats } from "./activity";
import { WORKOUTS } from "./workouts";

test("every loaded workout has its own kind of training", () => {
  const kinds = Object.fromEntries(WORKOUTS.map((w) => [w.id, activityOf(w)]));
  expect(kinds["upper-1"]).toBe("strength");
  expect(kinds["lower-2"]).toBe("strength");
  expect(kinds["rest"]).toBe("rest");
  expect(kinds["assault-bike"]).toBe("cycling");
  expect(kinds["hiit"]).toBe("cardio");
  expect(kinds["stretch"]).toBe("mobility");
  expect(kinds["run"]).toBe("running");
  expect(kinds["steps-10k"]).toBe("walking");
  expect(kinds["sport"]).toBe("sport");
  expect(Object.values(kinds)).not.toContain("other");
});

test("a workout written for one person is sorted by its name, and a list of sets is strength", () => {
  expect(activityOf({ id: "plan-1", name: "20 minute HIIT", exercises: [{}] })).toBe("cardio");
  expect(activityOf({ id: "plan-2", name: "Dumbbell full body", exercises: [{}] })).toBe("strength");
  expect(activityOf({ id: "plan-3", name: "Easy 5k run", exercises: [] })).toBe("running");
  expect(activityOf({ id: "something-new", name: "something-new", exercises: [] })).toBe("other");
});

test("each kind has a colour, an icon and a name", () => {
  for (const look of Object.values(ACTIVITIES)) {
    expect(look.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(look.label.length).toBeGreaterThan(0);
    expect(look.android.length).toBeGreaterThan(0);
  }
});

test("the month's sums count finished training, leave rest days out and ignore other months", () => {
  const stats = monthStats(
    [
      { day: "2027-01-02", status: "completed", activity: "cycling" },
      { day: "2027-01-02", status: "completed", activity: "strength" },
      { day: "2027-01-03", status: "planned", activity: "cardio" },
      { day: "2027-01-04", status: "skipped", activity: "walking" },
      { day: "2027-01-05", status: "completed", activity: "rest" },
      { day: "2026-12-31", status: "completed", activity: "strength" },
    ],
    "2027-01",
  );
  expect(stats.done).toBe(2);
  expect(stats.daysTrained).toBe(1);
  expect(stats.planned).toBe(1);
  expect(stats.skipped).toBe(1);
  expect(stats.byActivity.map((a) => a.activity)).toEqual(["cardio", "cycling", "rest", "strength"]);
});
