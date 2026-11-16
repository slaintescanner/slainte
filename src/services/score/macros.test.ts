import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMacroStrip, opensPerServing } from "./macros";

const value = (pills: ReturnType<typeof buildMacroStrip>, key: string) => pills.find((p) => p.key === key);

test("shows protein, carbs and fat per 100 g with sugars and saturates under them", () => {
  const pills = buildMacroStrip({ protein100g: 21, carbohydrates100g: 14, sugars100g: 2.8, fat100g: 4.2, saturatedFat100g: 0.8 });
  assert.deepEqual(pills.map((p) => p.label), ["Protein", "Carbs", "Fat"]);
  assert.equal(value(pills, "protein")?.value, "21 g");
  assert.equal(value(pills, "carbs")?.value, "14 g");
  assert.deepEqual(value(pills, "carbs")?.detail, { label: "Sugars", value: "2.8 g" });
  assert.equal(value(pills, "fat")?.value, "4.2 g");
  assert.deepEqual(value(pills, "fat")?.detail, { label: "Saturates", value: "0.8 g" });
});

test("per serving scales every figure to the pack serving", () => {
  const pills = buildMacroStrip({ protein100g: 10, carbohydrates100g: 60, sugars100g: 20, fat100g: 5, saturatedFat100g: 1 }, 30);
  assert.equal(value(pills, "protein")?.value, "3 g");
  assert.equal(value(pills, "carbs")?.value, "18 g");
  assert.deepEqual(value(pills, "carbs")?.detail, { label: "Sugars", value: "6 g" });
  assert.equal(value(pills, "fat")?.value, "1.5 g");
});

test("carbs the pack does not declare stay not listed, never worked out", () => {
  const pills = buildMacroStrip({ protein100g: 3, sugars100g: 5, fat100g: 1, energyKcal100g: 45 });
  assert.equal(value(pills, "carbs")?.value, undefined);
  assert.deepEqual(value(pills, "carbs")?.detail, { label: "Sugars", value: "5 g" });
});

test("a carb total lower than its own sugars is treated as a typo and hidden", () => {
  assert.equal(value(buildMacroStrip({ carbohydrates100g: 2, sugars100g: 10 }), "carbs")?.value, undefined);
});

test("bars open per serving when the pack states one", () => {
  assert.equal(opensPerServing({ name: "Peanut Protein Bar", nutriments: {} }, 55), true);
  assert.equal(opensPerServing({ name: "Fulfil", nutriments: { categoryTags: ["protein bars"] } }, 55), true);
});

test("everything else, and bars with no stated serving, stay per 100 g", () => {
  assert.equal(opensPerServing({ name: "Protein Bar", nutriments: {} }, undefined), false);
  assert.equal(opensPerServing({ name: "Greek Yoghurt", nutriments: { categoryTags: ["yogurts"] } }, 150), false);
  assert.equal(opensPerServing({ name: "Pearl Barley", nutriments: {} }, 75), false);
});

import { defaultServingSize as cerealServing } from "./macros";

test("a crispy breakfast cereal gets a 30 g bowl", () => {
  assert.equal(cerealServing({ name: "Rice Krunchies", nutriments: { categoryTags: ["breakfast cereals"] } }), "30 g");
});

test("granola and cereal bars keep their own serving", () => {
  assert.equal(cerealServing({ name: "Crunchy Granola", nutriments: { categoryTags: ["breakfast cereals"] } }), undefined);
  assert.equal(cerealServing({ name: "Krispies", nutriments: { categoryTags: ["breakfast cereals", "cereal bars"] } }), undefined);
});
