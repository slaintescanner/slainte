import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateFoodScore } from "./foodScore";
import { buildDietContext } from "./dailyReference";
import type { Product } from "@/services/products/types";

const base = { source: "brand_published", additives: [] } as unknown as Product;

/** Guinness Draught 440 ml can, barcode 5000213027738, per 100 ml. */
export const GUINNESS = {
  ...base,
  barcode: "5000213027738",
  name: "Guinness Draught",
  brand: "Guinness",
  category: "beer",
  ingredientsText: "Water, Malted Barley, Barley, Roasted Barley, Hops, Nitrogen, Yeast",
  nutriments: {
    energyKcal100g: 35,
    fat100g: 0,
    saturatedFat100g: 0,
    carbohydrates100g: 3.9,
    sugars100g: 0.2,
    fibre100g: 0,
    protein100g: 0.6,
    salt100g: 0.1,
  },
} as Product;

/** A plain whole food with nothing to flag and a Good-or-better score. */
export const BROCCOLI = {
  ...base,
  barcode: "0000000000000",
  name: "Broccoli",
  brand: "Supermarket",
  category: "vegetables",
  ingredientsText: "Broccoli",
  nutriments: {
    energyKcal100g: 35,
    fat100g: 0.4,
    saturatedFat100g: 0.1,
    carbohydrates100g: 4.4,
    sugars100g: 1.7,
    fibre100g: 2.6,
    protein100g: 2.8,
    salt100g: 0.02,
  },
} as Product;

/** A sweet treat whose panel is loud enough to speak for itself. */
export const SWEET_SNACK = {
  ...base,
  barcode: "0000000000001",
  name: "Sugar Cookies",
  brand: "Supermarket",
  category: "biscuits",
  ingredientsText: "Wheat flour, sugar, palm oil, butter, raising agents: sodium bicarbonate",
  additives: [],
  nutriments: {
    energyKcal100g: 480,
    fat100g: 18,
    saturatedFat100g: 9,
    carbohydrates100g: 72,
    sugars100g: 28,
    fibre100g: 2,
    protein100g: 5,
    salt100g: 0.9,
  },
} as Product;

function chipKeys(product: Product): string[] {
  return buildDietContext(product, calculateFoodScore(product)).chips.map((chip) => chip.key);
}

describe("diet context chips", () => {
  it("never claims a balanced diet for an alcoholic drink capped at Bad", () => {
    const score = calculateFoodScore(GUINNESS);
    assert.equal(score.score, 20);
    assert.equal(score.band, "Bad");
    assert.ok(!chipKeys(GUINNESS).includes("balanced"));
  });

  it("keeps the positive chip for a clean food that scores Good or better", () => {
    const score = calculateFoodScore(BROCCOLI);
    assert.ok(score.score >= 50);
    assert.ok(chipKeys(BROCCOLI).includes("balanced"));
  });

  it("still warns about loud nutrients and adds no positive chip", () => {
    const keys = chipKeys(SWEET_SNACK);
    assert.ok(keys.includes("sugars"));
    assert.ok(!keys.includes("balanced"));
  });
});
