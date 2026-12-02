import { test } from "node:test";
import assert from "node:assert/strict";
import { effectiveSugars, sugarTiers } from "./sugarTiers";

const MELODY = "Oats, honey, peanut butter (peanuts), roasted salted peanuts, dates, coconut oil, 50% dark chocolate (contains milk, soya), raw cacao powder";

test("sorts dates as intrinsic and honey as free", () => {
    assert.deepEqual(sugarTiers(MELODY), ["intrinsic", "free"]);
  });
test("offsets fibre for dried fruit above 6 g fibre, even with honey", () => {
    assert.ok(Math.abs(effectiveSugars(25.5, 7.2, MELODY)! - 18.3) < 1e-9);
  });
test("no offset at 6 g fibre or below", () => {
    assert.equal(effectiveSugars(25.5, 6, MELODY), 25.5);
  });
test("refined sugar cancels the offset", () => {
    assert.equal(effectiveSugars(25.5, 8, "Dates, oats, sugar"), 25.5);
  });
test("no dried fruit, no offset", () => {
    assert.equal(effectiveSugars(25.5, 8, "Oats, honey, peanuts"), 25.5);
  });
