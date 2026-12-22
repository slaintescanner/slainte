import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const pot = (name: string, tags: string[], category = "yogurt") =>
  ({
    id: name, barcode: "0000000000000", name, brand: "Test", category, additives: [],
    ingredientsText: "Skimmed Milk, Cultures, Water, Coffee, Sugar",
    nutriments: { energyKcal100g: 69, fat100g: 0, saturatedFat100g: 0, carbohydrates100g: 8, sugars100g: 6.9, protein100g: 8.9, salt100g: 0.08, categoryTags: tags },
  }) as unknown as Product;

describe("yogurt pots with a drink word in the name", () => {
  it("are scored as food, not as a drink", () => {
    assert.notEqual(calculateFoodScore(pot("High Protein Vanilla Latte Yogurt", ["yogurts"])).nutrition.category, "beverage");
    assert.notEqual(calculateFoodScore(pot("Organic Peach Kefir", ["kefir", "yogurts"], "kefir yogurt")).nutrition.category, "beverage");
  });
  it("leave real drinks on the drink scale", () => {
    assert.equal(calculateFoodScore(pot("Vanilla Latte", [], "")).nutrition.category, "beverage");
    assert.equal(calculateFoodScore(pot("Kefir Yogurt Drink", ["yogurts"])).nutrition.category, "beverage");
  });
});
