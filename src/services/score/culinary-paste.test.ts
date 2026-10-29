import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

const paste = (name: string, ingredientsText: string, additives: string[] = []): Product =>
  ({
    id: name, barcode: "", name, brand: "Test", category: "Sauces", organic: false, additives, source: "test",
    ingredientsText,
    nutriments: { energyKcal100g: 150, fat100g: 8, saturatedFat100g: 1, sugars100g: 6, protein100g: 3, salt100g: 6 },
  }) as Product;

describe("clean culinary pastes", () => {
  it("stay Good when the list is real aromatics", () => {
    const r = calculateFoodScore(paste("Thai Green Curry Paste", "Water, Rapeseed Oil, Green Chilli (13%), Lemongrass (11%), Onion, Garlic Powder, Ground Ginger, Salt, Lime, Lime Juice, Anchovy Extract (Fish), Coriander Leaf, Lime Leaves, Ground Cumin, Cornflour, Ground Turmeric, Sugar"));
    assert.ok(r.score >= 58 && r.score < 75);
    assert.equal(r.culinaryPaste, true);
  });

  it("lift a plain miso", () => {
    const r = calculateFoodScore(paste("Organic White Miso", "Water, organic soybeans, organic rice, salt, yeast, koji culture"));
    assert.equal(r.culinaryPaste, true);
  });

  it("get no lift when oil leads the list", () => {
    const r = calculateFoodScore(paste("Tikka Paste", "Rapeseed oil, water, modified maize starch, spices, salt"));
    assert.equal(r.culinaryPaste, false);
  });

  it("get no lift with a flagged additive", () => {
    const r = calculateFoodScore(paste("Red Curry Paste", "Chilli, garlic, salt, flavour enhancer (E621)", ["en:e621"]));
    assert.equal(r.culinaryPaste, false);
  });
});

describe("paste scores follow the jar", () => {
  it("rank an aromatics-led paste above an oil and starch padded one", () => {
    const clean = calculateFoodScore(paste("Red Curry Paste", "Dried red chilli, garlic, lemongrass, salt, shallot, galangal, kaffir lime peel, coriander seed, pepper"));
    const padded = calculateFoodScore(paste("Thai Green Curry Paste", "Water, Rapeseed Oil, Green Chilli (13%), Lemongrass (11%), Onion, Garlic Powder, Ground Ginger, Salt, Lime, Lime Juice, Anchovy Extract (Fish), Coriander Leaf, Lime Leaves, Ground Cumin, Cornflour, Ground Turmeric, Sugar"));
    assert.equal(clean.score, 74);
    assert.equal(padded.score, 63);
  });
});
