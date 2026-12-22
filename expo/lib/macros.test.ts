import { expect, test } from "bun:test";

import * as site from "../../src/lib/macro-calculator";
import { ACTIVITY_ORDER, BODY_GOAL_ORDER, DEFAULT_MACRO_PREFS, macroTargets, parseAge, parseHeight, parseMacroPrefs, prefsFromAccount, readDetails, SEXES } from "./macros";

test("the phone gives the same calories and macros as the account's calculator", () => {
  expect(ACTIVITY_ORDER).toEqual(site.ACTIVITY_ORDER);
  expect(BODY_GOAL_ORDER).toEqual(site.BODY_GOAL_ORDER);
  for (const sex of SEXES)
    for (const activity of ACTIVITY_ORDER)
      for (const goal of BODY_GOAL_ORDER)
        for (const meals of [3, 4, 5])
          for (const [age, heightCm, weightKg] of [[30, 180, 80], [60, 155, 50], [45, 168.5, 110.4], [17, 170, 60], [30, 170, 400]] as const) {
            const input = { sex, age, heightCm, weightKg, activity, goal, meals };
            expect(macroTargets(input)).toEqual(site.macroTargets(input));
          }
});

test("a 30 year old man, 180 cm and 80 kg, active and staying the same weight", () => {
  expect(macroTargets({ sex: "male", age: 30, heightCm: 180, weightKg: 80, activity: "moderate", goal: "maintain", meals: 4 })).toEqual({
    ok: true, maintenance: 2750, calories: 2750, floored: false, protein: 112, proteinMin: 96, proteinMax: 128, fat: 92, carbs: 369, meals: 4, perMeal: { calories: 690, protein: 28 },
  });
});

test("losing weight never goes under 1,200 kcal for women or 1,500 for men", () => {
  const small = macroTargets({ sex: "female", age: 60, heightCm: 155, weightKg: 50, activity: "sedentary", goal: "lose" });
  expect(small.ok && small.calories).toBe(1200);
  expect(small.ok && small.floored).toBe(true);
});

test("height is taken the way people type it", () => {
  expect(parseHeight("178", "cm")).toEqual({ ok: true, value: 178 });
  expect(parseHeight("178,5 cm", "cm")).toEqual({ ok: true, value: 178.5 });
  for (const typed of ["5'10", "5 10", "5ft 10in", "5'10\"", "5.10"]) expect(parseHeight(typed, "ft")).toEqual({ ok: true, value: 177.8 });
  expect(parseHeight("6", "ft")).toEqual({ ok: true, value: 182.9 });
  expect(parseHeight("5'13", "ft").ok).toBe(false);
  expect(parseHeight("90", "cm").ok).toBe(false);
});

test("under 18s are told it is for adults and get no numbers", () => {
  expect(parseAge("17")).toEqual({ ok: false, message: "This calculator is for adults. For anyone under 18, a GP or dietitian is the right guide." });
  expect(readDetails({ ...DEFAULT_MACRO_PREFS, sex: "female", age: "16", height: "165", weight: "60" }).ok).toBe(false);
});

test("details are ready only when all four are filled in", () => {
  expect(readDetails(DEFAULT_MACRO_PREFS)).toEqual({ ok: false, message: "Add your details to see your daily targets." });
  expect(readDetails({ ...DEFAULT_MACRO_PREFS, sex: "male", age: "30", height: "5'11", heightUnit: "ft", weight: "176", unit: "lb", goal: "gain" })).toEqual({
    ok: true, value: { sex: "male", age: 30, heightCm: 180.3, weightKg: 79.8, activity: "light", goal: "gain", meals: 4 },
  });
});

test("saved choices survive bad data and carry over from the protein calculator", () => {
  expect(parseMacroPrefs("not json")).toEqual(DEFAULT_MACRO_PREFS);
  expect(parseMacroPrefs(null, JSON.stringify({ weight: "80", unit: "lb", goal: "muscle", meals: 5 }))).toEqual({ ...DEFAULT_MACRO_PREFS, weight: "80", unit: "lb", meals: 5 });
  expect(prefsFromAccount({ sex: "female", age: 41, heightCm: 165, weightKg: 62.5, activity: "moderate", goal: "lose", meals: 3 })?.weight).toBe("62.5");
  expect(prefsFromAccount({ sex: "__unknown__", age: 41, heightCm: 165, weightKg: 62.5, activity: "moderate", goal: "lose", meals: 3 })).toBeNull();
});
