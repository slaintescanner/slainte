import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { effectiveSaturatedFat, wholeFoodSignals } from "./wholeFoodSignals";

const base = (p: Partial<Product>): Product => ({
  barcode: "0", name: "Test", additives: [], source: "brand_published", category: "ice cream",
  nutriments: { energyKcal100g: 224, fat100g: 14.6, saturatedFat100g: 8.9, sugars100g: 19.1, carbohydrates100g: 19.2, protein100g: 3.9, salt100g: 0.15 },
  ...p,
} as Product);

const emerald = base({ name: "Emerald Vanilla Bean Irish Ice Cream", ingredientsText: "Whole Milk (36%), Cream (Milk) (32%), Sugar, Water, Skimmed Milk Powder, Egg Yolk, Vanilla Extract, Stabilisers, Ground Vanilla Beans" });

describe("whole-food signals", () => {
  it("weights fresh dairy fat at 70% of its saturated fat", () => {
    assert.ok(wholeFoodSignals(emerald).includes("dairyFat"));
    assert.ok(Math.abs((effectiveSaturatedFat(emerald) ?? 0) - 8.9 * 0.7) < 1e-9);
  });
  it("does not treat vegetable fat ice cream as dairy fat", () => {
    const veg = base({ ingredientsText: "Water, Sugar, Coconut Oil, Skimmed Milk Powder, Emulsifier (E471)" });
    assert.ok(!wholeFoodSignals(veg).includes("dairyFat"));
    assert.equal(effectiveSaturatedFat(veg), 8.9);
  });
  it("dairy fat lifts the score, never lowers it", () => {
    const veg = { ...emerald, ingredientsText: emerald.ingredientsText!.replace("Cream (Milk) (32%)", "Palm Oil") };
    assert.ok(calculateFoodScore(emerald).score >= calculateFoodScore(veg).score);
  });
  it("a sea salt ice cream is not a seasoning", () => {
    const salt = { ...emerald, name: "Emerald Atlantic Sea Salt Irish Ice Cream" };
    assert.equal(calculateFoodScore(salt).score, calculateFoodScore(emerald).score);
  });
  it("kitchen ingredients only excludes stabilisers and gums", () => {
    assert.ok(!wholeFoodSignals(emerald).includes("kitchen"));
    assert.ok(wholeFoodSignals(base({ ingredientsText: "Peanuts (40%), Cacao Butter, Coconut Sugar, Cacao Powder" })).includes("kitchen"));
  });
  it("recognises live cultures, real sourdough and traditional cures", () => {
    assert.ok(wholeFoodSignals(base({ name: "Kefir", ingredientsText: "Milk, Live Kefir Cultures" })).includes("liveCultures"));
    assert.ok(wholeFoodSignals(base({ name: "Sourdough Loaf", category: "bread", ingredientsText: "Wheat Flour, Water, Sourdough Starter, Sea Salt" })).includes("sourdough"));
    assert.ok(!wholeFoodSignals(base({ name: "Sourdough Loaf", category: "bread", ingredientsText: "Wheat Flour, Water, Yeast, Sourdough, Salt" })).includes("sourdough"));
    assert.ok(wholeFoodSignals(base({ name: "Oak Smoked Salmon", category: "fish", ingredientsText: "Salmon (Fish), Salt, Oak Smoke" })).includes("traditionalCure"));
    assert.ok(!wholeFoodSignals(base({ name: "Smoked Salmon", category: "fish", ingredientsText: "Salmon, Salt, Smoke Flavouring" })).includes("traditionalCure"));
  });
});
