import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanIngredients } from "./cleanIngredients";

test("allergen markup from a source never reaches the ingredient list", () => {
  assert.equal(
    cleanIngredients('Sugar, whole <span class="allergen">MILK</span> </span>powder, whey powder product (<span class="allergen">MILK</span>), emulsifier (lecithins).'),
    "Sugar, whole MILK powder, whey powder product (MILK), emulsifier (lecithins).",
  );
  assert.equal(cleanIngredients("Oats (<5% sugar), salt &amp; pepper"), "Oats (<5% sugar), salt & pepper");
});
