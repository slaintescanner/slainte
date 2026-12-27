import { test } from "node:test";
import assert from "node:assert/strict";
import { labelGapMessage } from "./labelGaps";

const rows = (...labels: string[]) => labels.map((label) => ({ label }));

test("a scored product, or one that is never scored, gets no message", () => {
  assert.equal(labelGapMessage({ kind: "food", score: 74, ingredients: "Whey", nutritionPer100: [] }), null);
  assert.equal(labelGapMessage({ kind: "care", score: null, ingredients: null, nutritionPer100: [] }), null);
});

test("a food missing one figure is told which one", () => {
  const message = labelGapMessage({ kind: "food", score: null, ingredients: "Whey protein isolate, sucralose", nutritionPer100: rows("Energy", "Saturated fat", "Salt") });
  assert.match(message ?? "", /the sugars figure was not readable/);
});

test("several missing figures are listed together", () => {
  const message = labelGapMessage({ kind: "food", score: null, ingredients: "Oats", nutritionPer100: rows("Energy") });
  assert.match(message ?? "", /saturated fat, sugars and salt figures were/);
});

test("no table at all asks for the table, and no ingredients asks for those", () => {
  assert.match(labelGapMessage({ kind: "food", score: null, ingredients: "Oats, sugar", nutritionPer100: [] }) ?? "", /nutrition table was not readable/);
  assert.match(labelGapMessage({ kind: "food", score: null, ingredients: null, nutritionPer100: rows("Energy", "Saturated fat", "Sugars", "Salt") }) ?? "", /ingredient list was not readable/);
  assert.match(labelGapMessage({ kind: "supplement", score: null, ingredients: null, nutritionPer100: [] }) ?? "", /ingredient list was not readable/);
});
