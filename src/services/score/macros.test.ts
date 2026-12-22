import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMacroStrip, opensPerServing } from "./macros";

const value = (pills: ReturnType<typeof buildMacroStrip>, key: string) => pills.find((p) => p.key === key);

test("Flahavan's Organic Porridge Oats has all three declared macros, including its 40 g serving", () => {
  const oats = { protein100g: 11.25, carbohydrates100g: 65, fat100g: 5.75, sugars100g: 1, saturatedFat100g: 1 };
  assert.deepEqual(buildMacroStrip(oats).map((pill) => pill.value), ["11 g", "65 g", "5.8 g"]);
  assert.deepEqual(buildMacroStrip(oats, 40).map((pill) => pill.value), ["4.5 g", "26 g", "2.3 g"]);
});

test("missing macro figures retain three entries without invented values", () => {
  const pills = buildMacroStrip({ energyKcal100g: 370, sugars100g: 1, saturatedFat100g: 1, salt100g: 0.125 });
  assert.deepEqual(pills.map((pill) => [pill.key, pill.value]), [["protein", undefined], ["carbs", undefined], ["fat", undefined]]);
});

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

import { drinkPortionMl, isDrinkProduct } from "./macros";

test("a can of kombucha reads as a 330 ml drink", () => {
  const can = { name: "All About Kombucha Blueberry + Mint", nutriments: { categoryTags: ["fermented drinks"] } };
  assert.equal(isDrinkProduct(can), true);
  assert.equal(drinkPortionMl("1 can (330 ml)"), 330);
});

test("kefir bottles are drinks, kefir powder and yoghurts are not", () => {
  assert.equal(isDrinkProduct({ name: "Kefir strawberry", nutriments: { categoryTags: ["kefir"] } }), true);
  assert.equal(isDrinkProduct({ name: "Organic Peach Kefir", nutriments: { categoryTags: ["kefir yogurts", "yogurts"] } }), false);
  assert.equal(isDrinkProduct({ name: "Kefir starter powder", nutriments: { categoryTags: ["kefir"] } }), false);
  assert.equal(isDrinkProduct({ name: "Greek yoghurt", nutriments: { categoryTags: ["yogurts"] } }), false);
});

test("no believable portion means per 100 ml", () => {
  assert.equal(drinkPortionMl("24 pieces (25 g)"), undefined);
  assert.equal(drinkPortionMl(undefined), undefined);
  assert.equal(drinkPortionMl("50 cl"), 500);
});

test("cereals under the plant based foods and beverages umbrella are not drinks", () => {
  assert.equal(isDrinkProduct({ name: "Corn flakes", nutriments: { categoryTags: ["plant based foods and beverages", "breakfast cereals"] } }), false);
});

import { crackerPortion } from "./macros";
import { parseServingGrams } from "./nutrientPanel";

const crackers = { name: "SuperValu Cream Crackers", nutriments: { categoryTags: ["crackers"] } };

test("crackers swap one 6 g cracker for a 4 to 8 cracker portion worked out at 36 g", () => {
  const label = crackerPortion(crackers, "1 cracker (6 g)");
  assert.equal(label, "4 to 8 crackers, about 36 g");
  assert.equal(parseServingGrams(label), 36);
});

test("the portion follows the pack's own cracker weight", () => {
  assert.equal(crackerPortion(crackers, "4 crackers (24 g)"), "4 to 8 crackers, about 36 g");
  assert.equal(crackerPortion(crackers, "2 crackers (16 g)"), "4 to 8 crackers, about 48 g");
});

test("crackers with no pack serving still get a 36 g portion", () => {
  assert.equal(crackerPortion(crackers, undefined), "4 to 8 crackers, about 36 g");
});

test("snack packs, prawn crackers and other foods keep the pack serving", () => {
  assert.equal(crackerPortion(crackers, "1 pack (25 g)"), undefined);
  assert.equal(crackerPortion({ name: "Prawn Crackers", nutriments: { categoryTags: ["crackers"] } }, "10 g"), undefined);
  assert.equal(crackerPortion({ name: "Greek Yoghurt", nutriments: {} }, "150 g"), undefined);
});
