import { describe, it as test } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const base = {
  barcode: "1", name: "Dark Chocolate with Irish Whiskey", category: "chocolate",
  ingredientsText: "cocoa mass, sugar, cocoa butter, irish whiskey (0.6%), soya lecithin",
  additives: [],
  nutriments: { energyKcal100g: 487, fat100g: 32, saturatedFat100g: 20, sugars100g: 40, salt100g: 0, protein100g: 7.2, categoryTags: ["liqueur chocolates"] },
} as unknown as Product;

describe("whiskey chocolate", () => {
  test("is not given the 20 alcohol cap", () => {
    assert.ok(calculateFoodScore(base).score > 20);
  });
  test("a chocolate liqueur stating % vol is still alcohol", () => {
    assert.ok(calculateFoodScore({ ...base, name: "Chocolate cream liqueur 17% vol" }).score <= 20);
  });
});

describe("reviewed Irish chocolates", () => {
  test("Skelligs Very Dark lands in Poor, not Bad", () => {
    const p = { ...base, barcode: "5391007016916", name: "Very Dark Chocolate", ingredientsText: "Cocoa mass, sugar, fat-reduced cocoa powder, soy lecithin, natural vanilla flavouring" } as Product;
    assert.ok(calculateFoodScore(p).score >= 25);
  });
});
