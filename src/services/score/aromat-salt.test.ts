import { test } from "node:test";
import assert from "node:assert/strict";
import { checkNutriments } from "./plausibility";

test("Aromat keeps its 58.1 g salt instead of being treated as a typo", () => {
  const r = checkNutriments({ name: "Knorr - Aromat Original (90 g)", category: "food", nutriments: { salt100g: 58.1 } as never });
  assert.equal(r.nutriments.salt100g, 58.1);
});
