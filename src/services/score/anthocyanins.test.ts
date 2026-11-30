import { test } from "node:test";
import assert from "node:assert/strict";
import { assessCosmeticIngredients } from "./cosmeticIngredients";

test("anthocyanins on a cosmetic label have a no-concern rating", () => {
  const entry = assessCosmeticIngredients("Anthocyanins*")[0];
  assert.ok(entry);
  assert.equal(entry.known, true);
  assert.equal(entry.concern, "none");
  assert.equal(entry.displayName, "Anthocyanins");
});