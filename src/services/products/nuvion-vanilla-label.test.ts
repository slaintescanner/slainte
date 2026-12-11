import { test } from "node:test";
import assert from "node:assert/strict";
import { NUVION_VANILLA_LABEL, NUVION_VANILLA_SCORE } from "./nuvion-vanilla-label";
import { calculateFoodScore, meetsFoodMinimumData } from "../score/foodScore";
import { isSupplementProduct } from "../score/supplementScore";

test("the supplied Nuvion Vanilla food panel scores independently of Unflavoured", () => {
  assert.equal(NUVION_VANILLA_LABEL.barcode, "");
  assert.equal(meetsFoodMinimumData(NUVION_VANILLA_LABEL), true);
  assert.equal(isSupplementProduct(NUVION_VANILLA_LABEL), false);
  const score = calculateFoodScore(NUVION_VANILLA_LABEL);
  assert.equal(NUVION_VANILLA_SCORE, 64);
  assert.equal(score.band, "Good");
  assert.equal(score.sweetenerCount, 1);
});