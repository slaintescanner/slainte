import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { SCORE_EXAMPLES, scoreOf } from "./day-score-examples";

describe("protein yoghurt good vs bad example", () => {
  test("Glenisk Natural scores 91 and Lindahls Kvarg Vanilla scores 66", () => {
    const [good, bad] = SCORE_EXAMPLES["yoghurt"]!.items;
    assert.equal(scoreOf(good!.product)?.score, 91);
    assert.equal(scoreOf(bad!.product)?.score, 66);
  });
});

describe("oat milk scores quoted in the Day 31 article", () => {
  test("Oatly 60, Alpro 60, Flahavan's 68, Plenish 78", () => {
    const scores = SCORE_EXAMPLES["oat-milk"]!.items.map((i) => scoreOf(i.product)?.score);
    assert.deepEqual(scores, [60, 60, 68, 78]);
  });
});
