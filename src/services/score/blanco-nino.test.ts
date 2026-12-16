import { test } from "node:test";
import assert from "node:assert/strict";
import { rowToProduct, type ProductRow } from "../products/productRow";
import { isIrishProduct } from "../products/irish";
import { calculateFoodScore } from "./foodScore";

const row = {
  barcode: "5391528040292", name: "Chilli & Lime Tortilla Chips", brand: "Blanco Niño",
  category: "crisps", source: "label_verified", additives: ["E330"],
  ingredients_text: "Non-GMO White Corn (74%), High-Oleic Sunflower Oil, Salt, Sugar, Spices, Acid: Citric Acid, Chili Powder (<1%), Rice Flour, Lime Powder (<1%), Yeast Extract, Spice Extracts (inc. Ancho Chili (<1%)), Lime Oil",
  nutriments: { energyKcal100g: 510, fat100g: 26.6, saturatedFat100g: 2.3, carbohydrates100g: 63.8, sugars100g: 1.5, fibre100g: 4.3, protein100g: 5.9, salt100g: 1.3 },
} as ProductRow;

test("owner-reviewed Blanco Niño Chilli & Lime scores 57 Good", () => {
  const result = calculateFoodScore(rowToProduct(row));
  assert.equal(result.score, 57);
  assert.equal(result.band, "Good");
});

test("review does not lift other tortilla chip barcodes", () => {
  assert.equal(calculateFoodScore(rowToProduct({ ...row, barcode: "1234567890123" })).score, 49);
});

test("Blanco Niño exact brand aliases are Irish without matching unrelated brands", () => {
  assert.equal(isIrishProduct({ brand: "Blanco Niño" }), true);
  assert.equal(isIrishProduct({ brand: "Blanco Nino" }), true);
  assert.equal(isIrishProduct({ brand: "Blanco Nino Other Company" }), false);
  assert.equal(isIrishProduct({ brand: "Doritos" }), false);
});