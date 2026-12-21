import { test } from "node:test";
import assert from "node:assert/strict";

import { labelSubmission } from "./labelSubmission";

test("a label photo saves only the figures it showed", () => {
  const out = labelSubmission("5060486266357", {
    productName: "Oat Bar",
    brand: "Acme",
    ingredientsText: "Oats (60%), honey",
    per100g: { energyKcal: 410, sugars: 18, saturatedFat: null, salt: 0, fibre: undefined, protein: Number.NaN },
  });
  assert.deepEqual(out.nutriments, { energyKcal100g: 410, sugars100g: 18, salt100g: 0 });
  assert.equal(out.name, "Oat Bar");
  assert.equal(out.brand, "Acme");
  assert.equal(out.source, "label_photo");
});

test("a label photo never invents a name or an ingredient list", () => {
  const out = labelSubmission("5060486266357", { per100g: { sugars: 2 } });
  assert.equal(out.name, "This product");
  assert.equal(out.ingredientsText, undefined);
  assert.equal(out.brand, undefined);
});
