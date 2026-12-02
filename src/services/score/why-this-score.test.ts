import { test } from "node:test";
import assert from "node:assert/strict";
import { whyThisScore } from "./summary";

const reasons = [
  "Weak nutritional profile for its category.",
  "High in sugars at 25.5g per 100g.",
  "Good source of fibre at 7.2g per 100g.",
  "No additives of concern found in the listed ingredients.",
];

test("a Good score leads with strengths and drops the weak profile line", () => {
  const lines = whyThisScore(reasons, 54, { ingredientsText: "Oats, honey, peanuts, dates, coconut oil" });
  assert.equal(lines[0], "Good source of fibre at 7.2g per 100g.");
  assert.ok(!lines.some((l) => l.startsWith("Weak")));
  assert.ok(lines.includes("Sugars come from honey and dates, not refined sugar or syrups (25.5g per 100g)."));
});

test("refined sugar on the label keeps the plain high sugar line", () => {
  const lines = whyThisScore(reasons, 54, { ingredientsText: "Oats, sugar, dates" });
  assert.ok(lines.includes("High in sugars at 25.5g per 100g."));
});

test("Poor scores keep the weak profile line", () => {
  assert.equal(whyThisScore(reasons, 40)[0], "Weak nutritional profile for its category.");
});
