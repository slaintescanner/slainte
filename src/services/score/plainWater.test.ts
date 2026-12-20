import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "./foodScore";
import { isPlainWater } from "./plainWater";

const water = (
  name: string,
  ingredientsText = "",
  nutriments: Product["nutriments"] = {},
): Product =>
  ({
    barcode: "0000000000000",
    name,
    brand: "",
    ingredientsText,
    nutriments,
    additives: [],
  }) as unknown as Product;

test("plain bottled water scores 91: 100 less 9 for the plastic bottle", () => {
  for (const product of [
    water("SuperValu Still Water (2 L)"),
    water("Ballygowan Sparkling Water 500ml", "Carbonated Natural Mineral Water"),
    water("SuperValu Sparkling Water (2 L)", "Pure Water, Carbon Dioxide"),
    water("Deep RiverRock Still Water", "", {
      energyKcal100g: 0,
      sugars100g: 0,
      saturatedFat100g: 0,
      salt100g: 0,
    }),
  ]) {
    assert.equal(meetsFoodMinimumData(product), true, product.name);
    const result = calculateFoodScore(product);
    assert.equal(result.score, 91, product.name);
    assert.match(result.reasons.join(" "), /9 points come off for the plastic bottle/);
  }
});

test("water in glass keeps the full 100", () => {
  assert.equal(
    calculateFoodScore(water("San Pellegrino Sparkling Mineral Water Glass Bottle")).score,
    100,
  );
});

test("flavoured, sweetened and non-drink waters are not plain water", () => {
  for (const product of [
    water("Ballygowan Hint of Fruit Still Water Lemon"),
    water("Volvic Touch of Fruit Strawberry Flavoured Water"),
    water("Still Water", "Water, Citric Acid, Flavouring, Sucralose"),
    water("Sparkling Water", "", { sugars100g: 4.5 }),
    water("Tuna Chunks in Spring Water"),
    water("Tonic Water"),
    water("Coconut Water"),
    water("Water Biscuits"),
    water("Sparkling Water Kefir"),
  ]) {
    assert.equal(isPlainWater(product), false, product.name);
    assert.equal(meetsFoodMinimumData(product), false, product.name);
  }
});
