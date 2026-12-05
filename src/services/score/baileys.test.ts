import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import { isIrishProduct } from "../products/irish";
import type { Product } from "@/services/products/types";

const baileys = {
  id: "baileys", barcode: "5011013100156", name: "Baileys - Original Irish Cream", brand: "Baileys",
  category: "Irish cream", ingredientsText: "Irish whiskey, sugar, cream, cocoa extract", additives: [], novaGroup: 3,
  nutriments: { energyKcal100g: 327, fat100g: 13, saturatedFat100g: 1, carbohydrates100g: 25, sugars100g: 23, protein100g: 3, salt100g: 0.1 },
} as unknown as Product;

describe("Baileys Original Irish Cream", () => {
  it("is treated as alcohol and sits at the reviewed 29", () => {
    assert.equal(calculateFoodScore(baileys).score, 29);
  });
  it("other Baileys-branded drinks take the 20 alcohol cap", () => {
    assert.equal(calculateFoodScore({ ...baileys, barcode: "000" }).score, 20);
  });
  it("gets the Irish badge", () => {
    assert.equal(isIrishProduct(baileys), true);
  });
});
