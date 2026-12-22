import { test } from "node:test";
import assert from "node:assert/strict";

import { dailyTargets } from "@/services/assistant/targets";

import { ACTIVITY_ORDER, BODY_GOAL_ORDER, macroTargets, SEXES } from "./macro-calculator";

test("the calculator gives the same calories and protein range as the agent's daily targets", () => {
  for (const sex of SEXES)
    for (const activity of ACTIVITY_ORDER)
      for (const goal of BODY_GOAL_ORDER)
        for (const [age, heightCm, weightKg] of [[30, 180, 80], [60, 155, 50], [45, 168, 110], [17, 170, 60], [30, 170, 400]] as const) {
          const input = { sex, age, heightCm, weightKg, activity, goal };
          const mine = macroTargets(input);
          const theirs = dailyTargets(input);
          assert.equal(mine.ok, theirs.ok);
          if (mine.ok && theirs.ok) {
            assert.deepEqual(
              { maintenance: mine.maintenance, calories: mine.calories, proteinMin: mine.proteinMin, proteinMax: mine.proteinMax, floored: mine.floored },
              { maintenance: theirs.maintenance, calories: theirs.calories, proteinMin: theirs.proteinMin, proteinMax: theirs.proteinMax, floored: theirs.floored },
            );
          }
          if (!mine.ok && !theirs.ok) assert.equal(mine.reason, theirs.reason);
        }
});

test("fat is 30% of the calories and carbs take the rest", () => {
  const t = macroTargets({ sex: "male", age: 30, heightCm: 180, weightKg: 80, activity: "moderate", goal: "maintain" });
  assert.ok(t.ok);
  if (!t.ok) return;
  assert.equal(t.calories, 2750);
  assert.equal(t.protein, 112);
  assert.equal(t.fat, 92);
  assert.equal(t.carbs, 369);
  assert.ok(Math.abs(t.protein * 4 + t.carbs * 4 + t.fat * 9 - t.calories) <= 6);
});

test("under 18s get no numbers", () => {
  assert.deepEqual(macroTargets({ sex: "female", age: 17, heightCm: 165, weightKg: 60, activity: "light", goal: "lose" }), { ok: false, reason: "minor" });
});
