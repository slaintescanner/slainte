import { test } from "node:test";
import assert from "node:assert/strict";
import { additivesFromIngredients } from "./additives";

test("additives printed after their function class are counted", () => {
  const found = additivesFromIngredients("Strawberry [Sugar, Gelling Agent: Pectin, Stabiliser: Guar Gum]");
  assert.deepEqual(found.sort(), ["E412", "E440"]);
});
