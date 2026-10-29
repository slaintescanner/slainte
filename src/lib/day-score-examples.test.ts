import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { SCORE_EXAMPLES, scoreOf } from "./day-score-examples";

describe("protein yoghurt good vs bad example", () => {
  test("Glenisk Natural scores 91 and Lindahls Kvarg Vanilla scores 60", () => {
    const [good, bad] = SCORE_EXAMPLES["yoghurt"]!.items;
    assert.equal(scoreOf(good!.product)?.score, 91);
    assert.equal(scoreOf(bad!.product)?.score, 60);
  });
});

describe("oat milk scores quoted in the Day 31 article", () => {
  test("Oatly 59, Alpro 60, Flahavan's 67, Plenish 78", () => {
    const scores = SCORE_EXAMPLES["oat-milk"]!.items.map((i) => scoreOf(i.product)?.score);
    assert.deepEqual(scores, [59, 60, 67, 78]);
  });
});

describe("protein pudding scores quoted in the Day 32 article", () => {
  test("Milbona 73, Brooklea 73, GetPRO 74, Lindahls 74, Glenisk 91", () => {
    const scores = SCORE_EXAMPLES["protein-puddings"]!.items.map((i) => scoreOf(i.product)?.score);
    assert.deepEqual(scores, [73, 73, 74, 74, 91]);
  });
});
