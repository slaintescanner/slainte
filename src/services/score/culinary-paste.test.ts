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
  it("score at least 65 when the list is real aromatics", () => {
    const r = calculateFoodScore(paste("Thai Green Curry Paste", "Green chilli 13%, lemongrass 11%, onion, garlic, salt, galangal, lime leaves, coriander, cumin"));
    assert.ok(r.score >= 65);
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
