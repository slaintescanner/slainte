import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateFoodScore } from "./foodScore";
import { sweetenerCodes } from "./additives";
import type { Product } from "@/services/products/types";

const cokeZero = {
  barcode: "5000112630664", name: "Coca-Cola Zero", brand: "Coca-Cola", category: "diet cola soft drink",
  ingredientsText: "Carbonated water, colour (caramel E150d), phosphoric acid, sweeteners (aspartame, acesulfame K), natural flavourings, acidity regulator (sodium citrates), caffeine",
  additives: ["E150d", "E338", "E951", "E950", "E331"],
  nutriments: { energyKcal100g: 0.3, sugars100g: 0, saturatedFat100g: 0, fat100g: 0, salt100g: 0.02, protein100g: 0, categoryTags: ["beverages", "diet sodas"] },
} as unknown as Product;

test("a sweetener-only soft drink is never rated Good", () => {
  assert.ok(calculateFoodScore(cokeZero).score <= 49);
});

test("steviol glycoside variants count as one sweetener family", () => {
  assert.deepEqual(sweetenerCodes(["E960", "E960a", "en:e960c"]), ["E960"]);
});

test("the food scorer retains its sweetened-drink ceiling for food-path beverages", () => {
  for (const waterMl of [360, 480]) {
    const product: Product = {
      id: "0646680793049", barcode: "0646680793049",
      name: "Lemon-Lime Electrolyte Drink", brand: "Thirst", category: "beverage",
      ingredientsText: "Maltodextrin, citric acid, sodium chloride, magnesium glycinate, potassium chloride, trisodium phosphate, natural lemon and lime flavourings, calcium citrate, lime fruit powder, steviol glycosides",
      additives: ["E330", "E339", "E960"], novaGroup: 4, organic: false, source: "manufacturer_label",
      nutriments: {
        energyKcal100g: 180 * 6 / waterMl, carbohydrates100g: 45 * 6 / waterMl,
        fat100g: 0, saturatedFat100g: 0, sugars100g: 0, fibre100g: 0, protein100g: 0,
        salt100g: 21 * 6 / waterMl, categoryTags: ["en:beverages"],
      },
    };
    const result = calculateFoodScore(product);
    assert.equal(result.sweetenerCount, 1);
    assert.equal(result.score, 49);
  }
});
