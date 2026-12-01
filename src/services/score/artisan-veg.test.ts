import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateFoodScore } from "./foodScore";
import { additiveCodeFromText } from "./additives";
import type { Product } from "@/services/products/types";

const base = { source: "brand_published", additives: [] } as unknown as Product;

export const MELLAS = {
  ...base, barcode: "0299001000010", name: "Irish Butter Fudge Selection", brand: "Mella's", category: "fudge confectionery",
  ingredientsText: "Sugar, sweetened condensed milk (milk, sugar), butter (milk, 16%), water, caramel (sugar, condensed milk), golden syrup (partially inverted sugar syrup), glucose syrup, cocoa powder, Irish sea salt, freeze-dried raspberries, vanilla extract, raspberry flavour drops (flavouring preparations, flavouring substances, propylene glycol [E1520])",
  additives: ["E1520"],
  nutriments: { energyKcal100g: 476, fat100g: 21.4, saturatedFat100g: 14.8, carbohydrates100g: 69.5, sugars100g: 66.4, fibre100g: 1.5, protein100g: 2.28, salt100g: 0.8 },
} as Product;

export const JOES = {
  ...base, barcode: "0299001000027", name: "Carrot, Parsnip & Beetroot Crisps", brand: "Joe's Farm Crisps", category: "vegetable crisps",
  ingredientsText: "Carrot, parsnip, beetroot, sunflower oil, Achill Island sea salt",
  nutriments: { energyKcal100g: 581.1, fat100g: 43.92, saturatedFat100g: 3.84, carbohydrates100g: 39.35, sugars100g: 18.15, fibre100g: 6.5, protein100g: 3.85, salt100g: 0.7 },
} as Product;

describe("artisan Irish butter fudge", () => {
  it("caps at 34 Poor instead of the 24 Bad industrial cap", () => {
    assert.equal(calculateFoodScore(MELLAS).score, 34);
  });
  it("stays at the Bad cap with palm fat", () => {
    assert.ok(calculateFoodScore({ ...MELLAS, ingredientsText: MELLAS.ingredientsText + ", palm fat" }).score <= 29);
  });
  it("reads four-digit E numbers", () => {
    assert.equal(additiveCodeFromText("propylene glycol [E1520]"), "E1520");
  });
});

describe("whole-vegetable crisps", () => {
  it("score low Good from their own panel", () => {
    assert.equal(calculateFoodScore(JOES).score, 60);
  });
  it("stay capped when flavourings are added", () => {
    assert.ok(calculateFoodScore({ ...JOES, ingredientsText: JOES.ingredientsText + ", yeast extract" }).score <= 49);
  });
});
