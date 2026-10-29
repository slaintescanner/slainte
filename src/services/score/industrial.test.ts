import { describe, expect, it } from "vitest";
import { calculateFoodScore } from "./foodScore";
import type { Product } from "@/services/products/types";

const base = (p: Partial<Product>): Product => ({ barcode: "1", name: "x", additives: [], nutriments: {}, source: "test", ...p } as Product);

describe("industrial ingredients", () => {
  it("battered chicken balls are not Good", () => {
    const r = calculateFoodScore(base({ name: "Battered Chicken Balls", category: "chicken",
      ingredientsText: "Chicken Breast Fillet (58%), Flours (Wheat, Rice, Maize), Starch (Wheat), Salt, Modified Starch, Raising Agents, Palm Oil, Dextrin, Thickener (Guar Gum), Colour (Paprika Extract), Dextrose, Turmeric Powder, Water",
      nutriments: { energyKcal100g: 204, fat100g: 8.4, saturatedFat100g: 3.5, carbohydrates100g: 18.3, sugars100g: 0.5, protein100g: 13.6, salt100g: 0.91, fibre100g: 1 } }));
    console.log("chicken", r.score); expect(r.score).toBeLessThan(50);
  });
  it("breaded cod is not Good", () => {
    const r = calculateFoodScore(base({ name: "Breaded Cod Fillets", category: "fish",
      ingredientsText: "Cod (Fish) (52%), Wheat Flour, Water, Rapeseed Oil, Salt, Yeast, Yeast Extract, Wheat Starch, Garlic Powder, Onion Powder, Pepper, Mustard Powder, Flavourings, Raising Agents",
      nutriments: { energyKcal100g: 217, fat100g: 8.7, saturatedFat100g: 1.1, carbohydrates100g: 21, sugars100g: 0.4, fibre100g: 1.2, protein100g: 13, salt100g: 0.72 } }));
    console.log("cod", r.score); expect(r.score).toBeLessThan(50);
  });
  it("clean protein bar stays below Excellent", () => {
    const r = calculateFoodScore(base({ name: "Natural Protein Bar Choc Hazelnut", category: "protein bars",
      ingredientsText: "Milk Proteins, Chicory Fibre, Hazelnuts (12%), Dates, Cocoa Mass (6%), Cocoa Powder, Grape Juice Concentrate, Rice Starch, Water, Sea Salt, Natural Flavouring",
      nutriments: { energyKcal100g: 359, fat100g: 11, saturatedFat100g: 3.3, carbohydrates100g: 25, sugars100g: 18, fibre100g: 16, protein100g: 33, salt100g: 0.2 } }));
    console.log("bar", r.score); expect(r.score).toBeLessThan(75); expect(r.score).toBeGreaterThanOrEqual(50);
  });
});
