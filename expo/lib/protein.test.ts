import { expect, test } from "bun:test";

import * as site from "../../src/lib/protein-calculator";
import { calculateProtein, GOAL_ORDER, GOALS, gramsFor, MEAL_FOODS, parsePrefs, parseWeight } from "./protein";

test("the phone gives the same protein numbers as the site's calculator", () => {
  expect(GOAL_ORDER).toEqual(site.GOAL_ORDER);
  for (const goal of GOAL_ORDER) {
    expect(GOALS[goal].label).toBe(site.GOALS[goal].label);
    for (const kg of [30, 58.5, 72, 90, 250]) {
      for (const meals of [3, 4, 5]) expect(calculateProtein(kg, goal, meals)).toEqual(site.calculateProtein(kg, goal, meals));
    }
  }
});

test("the phone accepts and refuses the same weights as the site", () => {
  for (const [raw, unit] of [["72", "kg"], ["72,5", "kg"], ["160", "lb"], ["", "kg"], ["abc", "kg"], ["20", "kg"], ["600", "lb"]] as const) {
    const mine = parseWeight(raw, unit);
    const theirs = site.parseWeight(raw, unit);
    expect(mine.ok).toBe(theirs.ok);
    if (mine.ok && theirs.ok) expect(mine.kg).toBe(theirs.kg);
    if (!mine.ok && !theirs.ok) expect(mine.message).toBe(theirs.message);
  }
});

test("food figures come from the site's label-checked day", () => {
  const labels = JSON.stringify(site.PROTEIN_DAY);
  expect(labels).toContain("Chicken Breast");
  expect(site.PROTEIN_DAY[1]?.foods[0]?.protein).toBe((MEAL_FOODS[0].per100 * 150) / 100);
  expect(gramsFor(30, 24)).toBe(130);
});

test("saved choices survive bad data", () => {
  expect(parsePrefs("not json").goal).toBe("active");
  expect(parsePrefs(JSON.stringify({ weight: "80", unit: "lb", goal: "muscle", meals: 9 }))).toEqual({ weight: "80", unit: "lb", goal: "muscle", meals: 4 });
});
