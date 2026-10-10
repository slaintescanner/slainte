import { test } from "node:test";
import { strict as assert } from "node:assert";
import { cerealExamples } from "./cereal-examples";
import { calculateFoodScore, meetsFoodMinimumData } from "../services/score/foodScore";

test("both checked cereal labels qualify, while a missing saturated-fat figure does not", () => {
  assert.equal(cerealExamples.length, 2);
  for (const { product } of cerealExamples) {
    assert.equal(meetsFoodMinimumData(product), true);
    assert.equal(Number.isFinite(calculateFoodScore(product).score), true);
    assert.equal(meetsFoodMinimumData({ ...product, nutriments: { ...product.nutriments, saturatedFat100g: undefined } }), false);
  }
});

test("the checked oats label scores 92 and Corn Flakes scores 70 with the current formula", () => {
  const scores = cerealExamples.map(({ product }) => calculateFoodScore(product).score);
  assert.deepEqual(scores, [92, 70]);
});