import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

const base = (barcode: string, name: string, ingredientsText: string, sugar: number, sat: number, kcal: number): Product => ({
  id: barcode, barcode, name, brand: "Aldi", category: "confectionery", ingredientsText, additives: [],
  nutriments: { energyKcal100g: kcal, fat100g: sat * 1.7, saturatedFat100g: sat, carbohydrates100g: sugar + 5,
    protein100g: 5, salt100g: 0.2, sugars100g: sugar },
  organic: false, source: "label_photo",
});

describe("reviewed festive Bad tiers", () => {
  test("palm-fat selection box drops to 10 to 12", () => {
    const score = calculateFoodScore(base("85035935", "Classic Selection Belgian Chocolates",
      "Sugar, cocoa butter, cocoa mass, humectant: sorbitol syrup, invertase, polydextrose, emulsifier: lecithins (soya), vegetable fats (palm, shea)",
      46.6, 20.1, 540)).score;
    assert.ok(score >= 10 && score <= 12, `got ${score}`);
  });
  test("very sugary peppermint bark drops to 16 to 18", () => {
    const score = calculateFoodScore(base("4069366123866", "Peppermint Bark",
      "DARK CHOCOLATE (56%) (Cocoa Mass, Sugar, Cocoa Butter, Emulsifier: Lecithins (Soya)), WHITE CHOCOLATE (38%) (Sugar, Cocoa Butter, Whole Milk Powder), Sugar, Glucose, Peppermint Oil",
      49.7, 20.7, 540)).score;
    assert.ok(score >= 16 && score <= 18, `got ${score}`);
  });
  test("butter mince pies stay at 20 to 22", () => {
    const score = calculateFoodScore(base("4088600040219", "All butter 6 classic mince pies",
      "Wheat Flour, BUTTER (15%) (Milk), Sugar, SULTANAS (12%), Bramley Apple Purée, Glucose-Fructose Syrup, CURRANTS (3.5%), Palm Oil",
      31, 8.2, 400)).score;
    assert.ok(score >= 20 && score <= 22, `got ${score}`);
  });
  test("unreviewed sweets keep the 24 ceiling", () => {
    const score = calculateFoodScore(base("1234567890123", "Peppermint Bark",
      "Sugar, Cocoa Butter, Cocoa Mass, Peppermint Oil", 49.7, 20.7, 540)).score;
    assert.ok(score > 18, `got ${score}`);
  });
});

import { HOLIDAY_TUB_SCORES } from "./festiveBadTiers";
import { calculateFoodScore as scoreTub } from "./foodScore";
test("reviewed holiday tubs drop to the deep Bad tier", () => {
  const tub = (barcode: string, sugars100g: number) => scoreTub({
    id: barcode, barcode, name: "Celebrations chocolate tub", brand: "Mars", additives: [],
    categories: ["en:chocolates", "en:confectioneries"],
    ingredientsText: "sugar, glucose syrup, skimmed milk powder, cocoa butter, cocoa mass, palm fat, sunflower oil, emulsifier (soya lecithin), flavouring",
    nutriments: { categoryTags: ["en:confectioneries"], energyKcal100g: 494, fat100g: 24, saturatedFat100g: 14, carbohydrates100g: 62, sugars100g, proteins100g: 5.6, salt100g: 0.42 },
  } as never).score;
  assert.equal(tub("5000159570701", 55), 12);
  assert.equal(tub("7622210954695", 57), 12);
  assert.equal(tub("50251100", 57.5), 11);
  assert.equal(tub("7622201734862", 58), 11);
  assert.equal(Object.keys(HOLIDAY_TUB_SCORES).length, 10);
  assert.equal(tub("5000159542753", 55), 12);
});

test("Heinz Tomato Ketchup is reviewed at 21", async () => {
  const { REVIEWED_SAUCE_SCORES } = await import("./festiveBadTiers");
  assert.equal(REVIEWED_SAUCE_SCORES["5000157140869"], 21);
});
