import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

const NUVION: Product = {
  id: "5391530050890",
  barcode: "5391530050890",
  name: "Whey Protein Unflavoured 900g",
  brand: "Nuvion Nutrition",
  category: "whey protein powder",
  ingredientsText:
    "Whey protein powder (milk) (whey protein concentrate, whey protein isolate, emulsifier: sunflower and soya lecithin)",
  additives: ["E322"],
  nutriments: {
    energyKcal100g: 369,
    fat100g: 0.9,
    saturatedFat100g: 0.5,
    carbohydrates100g: 13,
    sugars100g: 4.6,
    fibre100g: 0,
    protein100g: 86,
    salt100g: 0.3,
    servingSize: "1 scoop (30 g)",
    labels: ["en:no-added-sugar"],
    categoryTags: ["whey protein powder"],
  },
  organic: false,
  source: "brand_published",
};

describe("Nuvion Unflavoured Whey Protein", () => {
  it("uses the owner-reviewed score of 75 Excellent", () => {
    const result = calculateFoodScore(NUVION);
    assert.equal(result.score, 75);
    assert.equal(result.band, "Excellent");
  });

  it("does not change the same label under another barcode", () => {
    const result = calculateFoodScore({ ...NUVION, id: "other", barcode: "5391530050891" });
    assert.equal(result.score, 74);
    assert.equal(result.band, "Good");
  });
});
