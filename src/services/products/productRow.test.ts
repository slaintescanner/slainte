import { test } from "node:test";
import assert from "node:assert/strict";
import { normaliseNutriments, rowToProduct } from "./productRow";

test("salt is worked out from declared sodium (x2.5)", () => {
  assert.equal(normaliseNutriments({ sodium_100g: 0.4 }).salt100g, 1);
});

test("saturates count as 0 only when total fat is 0", () => {
  assert.equal(normaliseNutriments({ fat100g: 0 }).saturatedFat100g, 0);
  assert.equal(normaliseNutriments({ fat100g: 3 }).saturatedFat100g, undefined);
});

test("missing salt with no sodium stays missing", () => {
  assert.equal(normaliseNutriments({ sugars100g: 5 }).salt100g, undefined);
});

test("an impossible calorie figure is rebuilt from fat, carbs and protein", () => {
  const p = rowToProduct({
    barcode: "1", name: "Beans", brand: null, image_url: null, category: "canned food",
    ingredients_text: "Beans, tomato, salt", additives: [], nova_group: null, source: "test", updated_at: "",
    nutriments: { energyKcal100g: 27200, fat100g: 0.2, carbohydrates_100g: 10, protein100g: 4.6, sugars100g: 1.9, saturatedFat100g: 0, salt100g: 0.6 },
  });
  assert.equal(p.nutriments.energyKcal100g, 60);
});
