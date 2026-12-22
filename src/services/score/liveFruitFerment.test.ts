import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import { LIVE_FRUIT_FERMENT_FROM } from "./liveFruitFerment";
import type { Product } from "@/services/products/types";

const PEACH =
  "Organic Skimmed Milk, Organic Peach (8%), Organic Cane Sugar, Organic Maize Starch, Natural Peach-Apricot Flavouring, Live Kefir Cultures";

const kefir = (over: Partial<Product>) =>
  ({
    id: "k", barcode: "0000000000001", name: "Organic Peach Fat Free Kefir", brand: "Test", category: "kefir yogurt",
    additives: [], ingredientsText: PEACH,
    nutriments: { energyKcal100g: 58, fat100g: 0.1, saturatedFat100g: 0.1, carbohydrates100g: 10.5, sugars100g: 9.7, protein100g: 3.7, salt100g: 0.1, categoryTags: ["kefir", "yogurts"] },
    ...over,
  }) as unknown as Product;

describe("live fruit kefirs and yogurts", () => {
  it("score above 74 on their own numbers once added or scanned after the rule", () => {
    assert.ok(calculateFoodScore(kefir({ createdAt: LIVE_FRUIT_FERMENT_FROM })).score > 74);
    assert.ok(calculateFoodScore(kefir({ createdAt: "2026-01-01T00:00:00Z", lastScannedAt: "2027-01-01T00:00:00Z" })).score > 74);
  });
  it("keep the old 74 limit on older rows that have not been scanned again", () => {
    assert.equal(calculateFoodScore(kefir({ createdAt: "2026-01-01T00:00:00Z" })).score, 74);
    assert.equal(calculateFoodScore(kefir({})).score, 74);
  });
  it("stay at 74 with a gum, an unnamed flavouring or no real fruit", () => {
    const now = { createdAt: LIVE_FRUIT_FERMENT_FROM };
    assert.ok(calculateFoodScore(kefir({ ...now, ingredientsText: `${PEACH}, Stabiliser: Guar Gum` })).score <= 74);
    assert.ok(calculateFoodScore(kefir({ ...now, ingredientsText: PEACH.replace("Natural Peach-Apricot Flavouring", "Flavouring") })).score <= 74);
    assert.ok(calculateFoodScore(kefir({ ...now, ingredientsText: PEACH.replace("Organic Peach (8%), ", "") })).score <= 74);
  });
});
