import { test } from "node:test";
import { strict as assert } from "node:assert";
import { NEXT_SCORE_EXAMPLES } from "./journal-next-scores";
import { scoreOf } from "./day-score-examples";

test("verified rice cake labels calculate distinct scanner scores", () => {
  const set = NEXT_SCORE_EXAMPLES["rice-cakes"];
  assert.ok(set);
  assert.deepEqual(set.items.map((item) => scoreOf(item.product)?.score), [75, 24]);
});

test("Irish 300ml Naked label stays separate from the 330ml cola pack", () => {
  const set = NEXT_SCORE_EXAMPLES["smoothie-cola"];
  assert.ok(set);
  const [smoothie, cola] = set.items;
  assert.ok(smoothie);
  assert.ok(cola);
  assert.equal(smoothie.product.nutriments.sugars100g, 8.8);
  assert.equal(cola.product.nutriments.sugars100g, 10.6);
  assert.equal(scoreOf(cola.product)?.score, 24);
});

test("sugar guide examples calculate from complete Irish dairy label records", () => {
  const items = NEXT_SCORE_EXAMPLES["no-added-sugar"]?.items;
  assert.ok(items);
  assert.equal(items.length, 2);
  const natural = items.find((item) => item.product.brand === "Glenisk");
  const pudding = items.find((item) => item.product.brand === "Lindahls");
  assert.ok(natural);
  assert.ok(pudding);
  assert.equal(natural.product.nutriments.sugars100g, 3.5);
  assert.equal(pudding.product.nutriments.sugars100g, 4.6);
  assert.equal(scoreOf(natural.product)?.score, 91);
  assert.equal(scoreOf(pudding.product)?.score, 70);
});