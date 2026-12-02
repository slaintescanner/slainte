import { test } from "node:test";
import assert from "node:assert/strict";
import { rowToProduct } from "./productRow";
import { calculateFoodScore } from "../score/foodScore";
import { effectiveSugars } from "../score/sugarTiers";

// Owner-supplied nutrition table, 2 December 2026. Fibre is not declared.
const product = rowToProduct({
  barcode: "0299001000041",
  name: "Melodys Date Me Energy Bar",
  brand: "Melodys",
  image_url: null,
  category: "energy bar",
  ingredients_text: "Oats, honey, peanut butter (peanuts), roasted salted peanuts, dates, coconut oil, 50% dark chocolate (contains milk, soya), raw cacao powder.",
  nutriments: {
    energyKj100g: 1778,
    energyKcal100g: 424,
    fat100g: 27.5,
    saturatedFat100g: 10.5,
    carbohydrates100g: 23.9,
    sugars100g: 10,
    protein100g: 25.3,
    salt100g: 0.76,
    servingSize: "1 bar (50 g)",
    labels: [],
    categoryTags: ["energy bar"],
  },
  additives: [],
  nova_group: null,
  source: "brand_published",
  updated_at: "2026-12-02T16:04:00Z",
});

test("Melody's supplied panel survives the catalogue read mapping", () => {
  const n = product.nutriments;
  assert.deepEqual(
    [n.energyKcal100g, n.fat100g, n.saturatedFat100g, n.carbohydrates100g, n.sugars100g, n.protein100g, n.salt100g],
    [424, 27.5, 10.5, 23.9, 10, 25.3, 0.76],
  );
  assert.equal(n.servingSize, "1 bar (50 g)");
});

test("undeclared fibre does not retain the old estimated dried-fruit discount", () => {
  assert.equal(product.nutriments.fibre100g, undefined);
  assert.equal(effectiveSugars(10, product.nutriments.fibre100g, product.ingredientsText), 10);
  assert.equal(calculateFoodScore(product).score, 53);
  assert.equal(calculateFoodScore(product).band, "Good");
});