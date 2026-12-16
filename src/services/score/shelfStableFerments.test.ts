import { test } from "node:test";
import assert from "node:assert/strict";
import { wholeFoodSignals } from "./wholeFoodSignals";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const base: Product = {
  barcode: "5391524931570",
  name: "Fresh Ginger Kombucha Drink",
  brand: "Frontier Foods",
  category: "beverages",
  ingredientsText:
    "Organic raw kombucha (carbonated water, organic sugar*, organic green tea leaves, organic traditional kombucha cultures), organic ginger (2%), sweetener: Steviolglycosides (from Stevia Leaves).",
  additives: [],
  nutriments: {
    energyKcal100g: 4.8,
    fat100g: 0.26,
    saturatedFat100g: 0.14,
    carbohydrates100g: 0.55,
    sugars100g: 0.27,
    protein100g: 0.05,
    salt100g: 0.1,
  },
} as unknown as Product;

test("reviewed ambient kombucha stays in Good, between 69 and 72, with no live-ferment credit", () => {
  const result = calculateFoodScore(base);
  assert.ok(result.score >= 69 && result.score <= 72, `score ${result.score}`);
  assert.equal(result.reasons.some((reason) => reason.startsWith("Live fermented drink")), false);
  assert.equal(result.reasons.some((reason) => reason.startsWith("Live cultures:")), false);
  assert.equal(result.reasons.some((reason) => reason.startsWith("Shelf-stable ferment")), true);
  assert.equal(wholeFoodSignals(base).includes("liveCultures"), false);
});

test("the same label under another barcode is still scored as a live ferment", () => {
  const result = calculateFoodScore({ ...base, barcode: "0000000000000" });
  assert.ok(result.score > 72, `score ${result.score}`);
});
