import { describe, test as it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const base = (p: Partial<Product>): Product => ({ barcode: "1", name: "x", additives: [], nutriments: {}, source: "test", ...p } as Product);

describe("industrial ingredients", () => {
  it("battered chicken balls are not Good", () => {
    const r = calculateFoodScore(base({ name: "Battered Chicken Balls", category: "chicken",
      ingredientsText: "Chicken Breast Fillet (58%), Flours (Wheat, Rice, Maize), Starch (Wheat), Salt, Modified Starch, Raising Agents, Palm Oil, Dextrin, Thickener (Guar Gum), Colour (Paprika Extract), Dextrose, Turmeric Powder, Water",
      nutriments: { energyKcal100g: 204, fat100g: 8.4, saturatedFat100g: 3.5, sugars100g: 0.5, protein100g: 13.6, salt100g: 0.91, fibre100g: 1 } }));
    assert.ok(r.score < 50);
  });
  it("breaded cod is not Good", () => {
    const r = calculateFoodScore(base({ name: "Breaded Cod Fillets", category: "fish",
      ingredientsText: "Cod (Fish) (52%), Wheat Flour, Water, Rapeseed Oil, Salt, Yeast, Yeast Extract, Wheat Starch, Garlic Powder, Onion Powder, Pepper, Mustard Powder, Flavourings, Raising Agents",
      nutriments: { energyKcal100g: 217, fat100g: 8.7, saturatedFat100g: 1.1, sugars100g: 0.4, fibre100g: 1.2, protein100g: 13, salt100g: 0.72 } }));
    assert.ok(r.score < 50);
  });
  it("clean protein bar stays below Excellent", () => {
    const r = calculateFoodScore(base({ name: "Natural Protein Bar Choc Hazelnut", category: "protein bars",
      ingredientsText: "Milk Proteins, Chicory Fibre, Hazelnuts (12%), Dates, Cocoa Mass (6%), Cocoa Powder, Grape Juice Concentrate, Rice Starch, Water, Sea Salt, Natural Flavouring",
      nutriments: { energyKcal100g: 359, fat100g: 11, saturatedFat100g: 3.3, sugars100g: 18, fibre100g: 16, protein100g: 33, salt100g: 0.2 } }));
    assert.ok(r.score < 75); assert.ok(r.score >= 50);
  });
});
