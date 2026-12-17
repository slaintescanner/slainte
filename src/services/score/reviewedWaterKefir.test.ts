import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const can = (barcode: string): Product => ({
  barcode,
  name: "Hopped Culture",
  brand: "King of Kefir",
  category: "beverages",
  ingredientsText: "Triple filtered water, lemon juice, hops, apple syrup, sea salt, water kefir culture.",
  additives: [],
  nutriments: {
    energyKcal100g: 2, fat100g: 0.2, saturatedFat100g: 0.08, carbohydrates100g: 0.1,
    sugars100g: 0.1, protein100g: 0.1, salt100g: 0.0025,
  },
} as unknown as Product);

test("the five King of Kefir cans take their reviewed scores, 85 to 89, all different", () => {
  const expected: Record<string, number> = {
    "5391538610096": 89,
    "5391538610300": 88,
    "5391538610072": 87,
    "5391538610065": 86,
    "5391538610089": 85,
  };
  for (const [barcode, score] of Object.entries(expected)) {
    assert.equal(calculateFoodScore(can(barcode)).score, score, barcode);
  }
});

test("the same label under another barcode keeps its computed score", () => {
  assert.equal(calculateFoodScore(can("0000000000000")).score, 87);
});
