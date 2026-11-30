import { test } from "node:test";
import assert from "node:assert/strict";
import { SUPERNATURE_LABELS, supernatureProduct } from "./supernature-handoff";
import { parseServingGrams } from "../score/nutrientPanel";
import { calculateFoodScore, meetsFoodMinimumData } from "../score/foodScore";

const expected = [
  [597, 47, 22, 31, 24, 8, 0.07],
  [625, 54, 19, 28, 22, 8, 0.06],
  [622, 53, 21, 31, 25, 7, 0.06],
  [649, 54, 20, 30, 26, 9, 0.005],
  [595, 49, 18, 29, 25, 11, 0.006],
  [601, 49, 20, 32, 28, 9, 0.003],
];

// Owner-approved spread: more nut and protein up, more sugar, sat fat and energy down.
const expectedScores = [57, 58, 55, 56, 59, 54];

SUPERNATURE_LABELS.forEach((label, i) => {
  test(`${label.name} scores the supplied per-100-g panel`, () => {
    const p = supernatureProduct(label);
    const n = p.nutriments;
    assert.deepEqual([n.energyKcal100g, n.fat100g, n.saturatedFat100g, n.carbohydrates100g, n.sugars100g, n.protein100g, n.salt100g], expected[i]);
    assert.equal(meetsFoodMinimumData(p), true);
    assert.equal(n.fibre100g, undefined);
    assert.equal(p.additives.length, 0);
    assert.equal(calculateFoodScore(p).sweetenerCount, 0);
    assert.equal(calculateFoodScore(p).score, expectedScores[i]);
    assert.equal(calculateFoodScore(p).band, "Good");
  });
});

test("one hazelnut cluster is 17 g within a 34 g pack", () => {
  const label = SUPERNATURE_LABELS[1];
  assert.ok(label);
  const p = supernatureProduct(label);
  assert.equal(label.pack, 34);
  assert.equal(parseServingGrams(p.nutriments.servingSize), 17);
  assert.equal(label.kcal * 17 / 100, 106.25);
  assert.equal(label.sugars * 17 / 100, 3.74);
  assert.equal(label.fat * 17 / 100, 9.18);
});

test("covered almonds keep their own catalogue identity and 38 g pack", () => {
  const covered = SUPERNATURE_LABELS[5];
  const clusters = SUPERNATURE_LABELS[4];
  assert.ok(covered && clusters);
  assert.equal(covered.barcode, "5391534340270");
  assert.equal(covered.pack, 38);
  assert.notEqual(covered.barcode, clusters.barcode);
});
test("a dairy milk style bar stays outside the whole-food treat rule", () => {
  const p = supernatureProduct(SUPERNATURE_LABELS[0]!);
  p.ingredientsText = "Sugar, cocoa butter, peanuts (40%), milk powder, emulsifier (soya lecithin).";
  assert.equal(calculateFoodScore(p).score <= 29, true);
});
