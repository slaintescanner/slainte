import { test } from "node:test";
import assert from "node:assert/strict";
import { freshLosesLabelData, hasLabelData, isProtectedSource, missingPanelKeys, sourceAfterLabelPhoto } from "./protectedSources";

test("a label photo protects an externally sourced row", () => {
  assert.equal(sourceAfterLabelPhoto("open_food_facts"), "label_photo");
  assert.equal(sourceAfterLabelPhoto("web_lookup"), "label_photo");
  assert.equal(sourceAfterLabelPhoto("community"), "label_photo");
  assert.equal(sourceAfterLabelPhoto(null), "label_photo");
  assert.equal(sourceAfterLabelPhoto("brand_published"), "brand_published");
  assert.ok(isProtectedSource(sourceAfterLabelPhoto("open_food_facts")));
});

test("open database sources stay refreshable", () => {
  assert.equal(isProtectedSource("open_food_facts"), false);
  assert.equal(isProtectedSource("web_lookup"), false);
  assert.equal(isProtectedSource("label_verified"), true);
});

test("a refresh with no ingredient list cannot replace one that has it", () => {
  const stored = { ingredientsText: "Oats", nutriments: { sugars100g: 1, salt100g: 0 } };
  assert.equal(freshLosesLabelData(stored, { nutriments: { sugars100g: 1, salt100g: 0 } }), true);
  assert.equal(freshLosesLabelData(stored, { ingredientsText: "Oats", nutriments: { sugars100g: 1 } }), true);
  assert.equal(freshLosesLabelData(stored, { ingredientsText: "Oats", nutriments: { sugars100g: 2, salt100g: 0, fat100g: 3 } }), false);
});

test("a member can add only the figures a record does not state", () => {
  const stored = { ingredientsText: "Oats", nutriments: { sugars100g: 1, salt100g: 0 } };
  assert.equal(hasLabelData(stored), true);
  assert.equal(hasLabelData({ nutriments: {} }), false);
  const open = missingPanelKeys(stored);
  assert.equal(open.includes("sugars100g"), false);
  assert.equal(open.includes("salt100g"), false);
  assert.equal(open.includes("protein100g"), true);
  assert.equal(missingPanelKeys({ nutriments: {} }).length, 8);
});
