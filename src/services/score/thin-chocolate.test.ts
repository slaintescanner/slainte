import { it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

it("a chocolate record with a one-line ingredient list does not get the whole-food minimum of 55", () => {
  const bar = {
    id: "aero", barcode: "", name: "Aero chocolate 165", brand: "Nestlé", category: "chocolate",
    organic: false, additives: [], source: "test", ingredientsText: "smooth bubbly milk chocolate",
    nutriments: { energyKcal100g: 540, fat100g: 31, saturatedFat100g: 17.7, sugars100g: 56.7, protein100g: 6, salt100g: 0.2 },
  } as Product;
  assert.ok(calculateFoodScore(bar).score < 50);
});
