import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { productOneLiner } from "./oneLiner";

export const POWER_SLICE = {
  barcode: "0299001000140",
  name: "Power Slice",
  brand: "Jo's Absolute Nutrition",
  category: "Snacks",
  ingredientsText:
    "Cocoa (21.25%), Cocoa 16%, Whey Protein Concentrate (Milk) 15% (Cocoa Powder, Flavour, Stabiliser (Sodium Carboxymethylcellulose), Emulsifier (Soya Lecithin), Sweetener (Sucralose)), Raisins, Honey, Maple Syrup",
  additives: [],
  nutriments: { energyKcal100g: 468, fat100g: 29.6, saturatedFat100g: 25.15, carbohydrates100g: 35.5, sugars100g: 27.4, fibre100g: 5.3, protein100g: 17.7, salt100g: 0.42, categoryTags: ["snacks", "bars"] },
  source: "brand_published",
} as unknown as Product;

describe("Power Slice", () => {
  it("scores Good once the sweetener is a sub-ingredient trace and fibre clears 5 g", () => {
    const s = calculateFoodScore(POWER_SLICE).score;
    assert.ok(s >= 50, `got ${s}`);
  });
  it("a top-level sweetener keeps the full penalty", () => {
    const top = { ...POWER_SLICE, ingredientsText: POWER_SLICE.ingredientsText + ", Sweetener (Sucralose)" } as Product;
    assert.ok(calculateFoodScore(top).score < calculateFoodScore(POWER_SLICE).score);
  });
});
