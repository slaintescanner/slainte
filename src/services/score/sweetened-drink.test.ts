import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateFoodScore } from "./foodScore";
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
