import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { productOneLiner } from "./oneLiner";

const feigherys500 = {
  barcode: "5391507731500",
  name: "Irish Homegrown Beetroot Juice with Irish Apples",
  brand: "Feighery's Farm",
  category: "fruit juices",
  ingredientsText: "Beetroot juice (70%), apple juice (30%)",
  additives: [],
  nutriments: {
    energyKcal100g: 36,
    sugars100g: 7.1,
    salt100g: 0.05,
  },
  source: "test",
} as unknown as Product;

const feigherys250 = { ...feigherys500, barcode: "5391507731470", name: "Irish Homegrown Beetroot Juice with Irish Apples 250ml" } as unknown as Product;

describe("hand-set product hooks", () => {
  it("Feighery's 500ml bottle gets the homegrown hook", () => {
    assert.equal(
      productOneLiner(feigherys500, calculateFoodScore(feigherys500)),
      "Proper homegrown beetroot and apple juice.",
    );
  });
  it("Feighery's 250ml bottle gets the same hook", () => {
    assert.equal(
      productOneLiner(feigherys250, calculateFoodScore(feigherys250)),
      "Proper homegrown beetroot and apple juice.",
    );
  });
  it("other products still get rule-based lines", () => {
    const other = { ...feigherys500, barcode: "5020934000728" } as unknown as Product;
    assert.notEqual(
      productOneLiner(other, calculateFoodScore(other)),
      "Proper homegrown beetroot and apple juice.",
    );
  });
});

// Saved figures for the NOMO advent calendar, photographed by the owner.
const nomo = {
  barcode: "5010775205024",
  name: "Nomo Advent Calendar",
  brand: "Nomo",
  category: "food",
  ingredientsText:
    "Sugar, cocoa butter*, rice powder (dried rice syrup, rice starch, rice flour), cocoa mass*, inulin, shea oil, emulsifier (lecithins), sea salt, flavourings.",
  additives: [],
  nutriments: {
    labels: ["en:gluten-free", "en:vegan", "en:no-palm-oil"],
    fat100g: 34,
    salt100g: 0.0875,
    sugars100g: 33,
    protein100g: 2.4,
    categoryTags: [],
    energyKcal100g: 563,
    saturatedFat100g: 20,
    carbohydrates100g: 62,
  },
  source: "test",
} as unknown as Product;

describe("NOMO advent calendar hook", () => {
  it("gets the palm oil free and vegan line", () => {
    assert.equal(
      productOneLiner(nomo, calculateFoodScore(nomo)),
      "Palm oil free and vegan. The better of a bad bunch.",
    );
  });
  it("another advent calendar does not get that line", () => {
    const other = {
      ...nomo,
      barcode: "8000500237601",
      name: "Kinder Advent Calendar",
      brand: "Kinder",
      ingredientsText: "Milk chocolate with skimmed milk powder, palm fat, sugar, cocoa mass.",
      nutriments: { ...nomo.nutriments, labels: [], sugars100g: 53.3, saturatedFat100g: 22.6, energyKcal100g: 566 },
    } as unknown as Product;
    assert.notEqual(
      productOneLiner(other, calculateFoodScore(other)),
      "Palm oil free and vegan. The better of a bad bunch.",
    );
  });
});

describe("tortilla wraps are bread, not corn chips or crisps", () => {
  it("a wheat wrap filed under crisps never gets a fried corn or spud line", () => {
    const wraps = {
      barcode: "5099839753633",
      name: "Tesco Mini White Tortilla Wraps Plain 8 Pack",
      brand: "Tesco",
      category: "crisps",
      ingredientsText: "Wheat Flour, Water, Palm Oil, Humectant (Glycerol), Wheat Fibre, Sugar, Salt",
      additives: [],
      nutriments: { energyKcal100g: 300, sugars100g: 2.4, salt100g: 1.1 },
      source: "test",
    } as unknown as Product;
    const line = productOneLiner(wraps, calculateFoodScore(wraps)) ?? "";
    assert.doesNotMatch(line, /fried corn|spud/);
  });
});
