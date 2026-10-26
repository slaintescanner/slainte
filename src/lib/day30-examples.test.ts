import { test } from "node:test";
import { strict as assert } from "node:assert";
import { DAY30_PAIRS, day30Results, day30Score } from "./day30-examples";

test("Day 30 scores 18 products and leaves the bolognese pair unscored", () => {
  assert.equal(day30Results().length, 18);
  const sauce = DAY30_PAIRS.find((p) => p.id === "09")!;
  assert.equal(sauce.a, null);
});

test("Day 30 headline scores match the article copy", () => {
  const s = (id: string, side: "a" | "b") => day30Score(DAY30_PAIRS.find((p) => p.id === id)![side]!.product)!.score;
  assert.equal(s("01", "a"), 96);
  assert.equal(s("04", "a"), 96);
  assert.equal(s("05", "a"), 24);
  assert.equal(s("05", "b"), 24);
  assert.ok(s("07", "b") > s("07", "a"));
});
