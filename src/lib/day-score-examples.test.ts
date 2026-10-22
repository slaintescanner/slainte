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
