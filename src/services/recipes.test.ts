import { test } from "node:test";
import assert from "node:assert/strict";

import { fitsInBook, MAX_RECIPES, recipeKey } from "./recipes";

test("the same recipe name in other capitals or spacing is one recipe", () => {
  assert.equal(recipeKey("  Chicken and  Pepper Traybake "), recipeKey("chicken and pepper traybake"));
  assert.notEqual(recipeKey("Chicken traybake"), recipeKey("Chicken and pepper traybake"));
});

test("a full book takes no new recipe but still takes one it already holds", () => {
  assert.equal(fitsInBook(MAX_RECIPES - 1, false), true);
  assert.equal(fitsInBook(MAX_RECIPES, false), false);
  assert.equal(fitsInBook(MAX_RECIPES, true), true);
});
