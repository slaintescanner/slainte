import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const soda = (name: string, extra: Partial<Product> = {}) =>
  ({
    id: name, barcode: "0000000000000", name, brand: "Test", category: "soft drinks",
    ingredientsText: "Carbonated Water, Ginger Juice, Lemon Juice, Sugar, Citric Acid.", additives: [],
    nutriments: { energyKcal100g: 31, fat100g: 0.03, saturatedFat100g: 0.01, carbohydrates100g: 7.48, sugars100g: 7.46, protein100g: 0, salt100g: 0.1 },
    ...extra,
  }) as unknown as Product;

const capped = (product: Product) =>
  calculateFoodScore(product).reasons.some((reason) => /alcohol/i.test(reason));

describe("ginger ale, ginger beer and root beer", () => {
  it("are scored as soft drinks, not alcohol", () => {
    for (const name of ["Ginger ale", "Ginger Beer", "Classic Root Beer"]) assert.equal(capped(soda(name)), false, name);
  });
  it("still take the alcohol cap when a strength is declared", () => {
    assert.equal(calculateFoodScore(soda("Ginger Beer 4% vol")).score, 20);
  });
  it("leave real ale and beer capped", () => {
    assert.equal(calculateFoodScore(soda("Pale Ale")).score, 20);
    assert.equal(calculateFoodScore(soda("Ginger beer and rum")).score, 20);
  });
});
