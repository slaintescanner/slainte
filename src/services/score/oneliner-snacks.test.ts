import { test } from "node:test";
import assert from "node:assert/strict";
import { leadingIngredients } from "./dynamicCopy";

test("ingredient reading ignores the maker address and allergy box", () => {
  const list = leadingIngredients(
    "60% Dark chocolate coating (sugar, cocoa mass), 40% corn cake (99% corn, corn oil, sea salt). GLUTEN FREE/VEGAN Allergens SOY Con Forever Health Foods Mondello Road, Caragh, Naas, Co. Kildare Tel: 045 866103",
  );
  assert.ok(!list.includes("caragh"));
  assert.equal(list.length, 2);
});

test("ampersands retain the declared egg ingredient instead of filtering it out", () => {
  assert.deepEqual(leadingIngredients("Rapeseed Oil (78%), EGG & EGG Yolk (7.9%), Water"), [
    "rapeseed oil", "egg and egg yolk", "water",
  ]);
});
