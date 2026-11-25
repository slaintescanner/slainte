import { test } from "node:test";
import assert from "node:assert/strict";
import { checkNutriments } from "./plausibility";

test("photo-confirmed salt of 58.1 g on plain 'food' is kept", () => {
  const r = checkNutriments({ name: "Mystery mix", category: "food", nutriments: { salt100g: 58.1 }, saltConfirmed: true });
  assert.equal(r.nutriments.salt100g, 58.1);
});

test("unconfirmed 58.1 g salt on plain 'food' is still dropped", () => {
  const r = checkNutriments({ name: "Mystery mix", category: "food", nutriments: { salt100g: 58.1 } });
  assert.equal(r.nutriments.salt100g, undefined);
});
