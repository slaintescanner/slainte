import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

const ballymaloe: Product = {
  id: "5099229003317",
  barcode: "5099229003317",
  name: "Ballymaloe Squeezy Mayo 300g",
  brand: "Ballymaloe",
  category: "sauces",
  ingredientsText: "Sunflower Oil (79%), Egg Yolk (9%), White Wine Vinegar, Extra Virgin Olive Oil, Condiment Vinegar (White Wine Vinegar, Grape Must), White Pepper, Sea Salt, Dijon Mustard (Water, Mustard Seeds, Spirit Vinegar, Salt)",
  additives: [],
  novaGroup: 3,
  nutriments: {
    energyKcal100g: 708,
    fat100g: 77,
    saturatedFat100g: 9.3,
    carbohydrates100g: 0.8,
    sugars100g: 0.5,
    fibre100g: 0,
    protein100g: 1.7,
    salt100g: 0.68,
    categoryTags: ["condiments", "sauces", "mayonnaises"],
  },
  organic: false,
  source: "label_verified",
};

test("owner-reviewed Ballymaloe Squeezy Mayo scores exactly 46 Poor", () => {
  const result = calculateFoodScore(ballymaloe);
  assert.equal(result.score, 46);
  assert.equal(result.band, "Poor");
});

test("the reviewed score is scoped away from another clean mayonnaise", () => {
  const result = calculateFoodScore({ ...ballymaloe, barcode: "5000000000000" });
  assert.equal(result.score, 38);
});
