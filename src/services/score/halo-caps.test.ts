import { it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { resolveFoodCategory } from "./nutriScore2023";

const p = (o: Partial<Product>) =>
  ({ id: "x", barcode: "", brand: "", organic: false, additives: [], source: "test", ...o }) as Product;

it("chocolate is not treated as a drink", () => {
  assert.notEqual(resolveFoodCategory("chocolate"), "beverage");
});

it("a soft drink with 4.5 g added sugar per 100 ml is never Good", () => {
  const s = calculateFoodScore(p({ name: "Lucozade Energy", category: "beverages", ingredientsText: "carbonated water, glucose syrup, citric acid", nutriments: { energyKcal100g: 19, sugars100g: 4.5, fat100g: 0, saturatedFat100g: 0, salt100g: 0, protein100g: 0 } })).score;
  assert.ok(s <= 49);
});

it("golden syrup finishes at 34 or below", () => {
  const s = calculateFoodScore(p({ name: "Golden Syrup", category: "syrups", ingredientsText: "partially inverted refiners syrup", nutriments: { energyKcal100g: 325, sugars100g: 80.5, fat100g: 0, saturatedFat100g: 0, salt100g: 0.1, protein100g: 0 } })).score;
  assert.ok(s <= 34);
});

it("pure honey keeps the whole-food floor of 55", () => {
  const s = calculateFoodScore(p({ name: "Pure Irish Honey", category: "honey", ingredientsText: "honey", nutriments: { energyKcal100g: 330, sugars100g: 81.5, fat100g: 0, saturatedFat100g: 0, salt100g: 0, protein100g: 0.4 } })).score;
  assert.ok(s >= 55);
});

it("a KitKat is capped in Bad", () => {
  const s = calculateFoodScore(p({ name: "KitKat 4 Finger", category: "snacks", ingredientsText: "sugar, wheat flour, cocoa butter, skimmed milk powder, cocoa mass, palm fat, emulsifier (sunflower lecithin)", nutriments: { energyKcal100g: 518, sugars100g: 48, fat100g: 26, saturatedFat100g: 15, salt100g: 0.2, protein100g: 6.5 } })).score;
  assert.ok(s <= 24);
});
