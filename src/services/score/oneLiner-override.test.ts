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
