import { test } from "node:test";
import assert from "node:assert/strict";

import { RecipeToSave } from "@/lib/api-schemas/recipes";

import { allergensOf, dietsOf, libraryRecipes, mayBrowseRecipes, perServing } from "./library";
import type { Line } from "./recipes";

const egg: Line = ["egg", "eggs", 2, "", 100];
const oats: Line = ["oats", "oats", 50, "g", 50];

test("figures are summed from the weights and split between the servings", () => {
  // 100 g egg is 131 kcal and 12.6 g protein; 50 g oats is 190.5 kcal and 5.45 g protein.
  assert.deepEqual(perServing({ servings: 1, lines: [egg, oats] }), { kcal: 322, protein: 18, carbs: 35, fat: 13 });
  assert.equal(perServing({ servings: 2, lines: [egg, oats] }).kcal, 161);
});

test("a recipe carries every allergen its ingredients are, and apart from that what their packs may carry", () => {
  const { contains, check } = allergensOf({ lines: [oats, ["soySauce", "soy sauce", 1, "tbsp", 16]] });
  assert.deepEqual([...contains].sort(), ["oats", "soybeans", "wheat"]);
  // Wheat is certain from the soy sauce, so it is not repeated as something to check.
  assert.deepEqual([...check].sort(), ["barley", "rye"]);
});

test("diets come from what is in the recipe", () => {
  const of = (...lines: Line[]) => dietsOf({ servings: 1, lines });
  assert.ok(!of(oats, ["honey", "honey", 1, "tbsp", 20]).includes("vegan"));
  assert.ok(of(oats).includes("vegan"));
  assert.ok(!of(["salmon", "salmon", 1, "", 140]).includes("vegetarian"));
  assert.ok(of(["salmon", "salmon", 1, "", 140]).includes("pescatarian"));
  assert.ok(!of(["porkLoin", "pork", 1, "", 140]).includes("porkFree"));
  assert.ok(of(["chickenBreast", "chicken", 1, "", 140]).includes("porkFree"));
  // Low in carbohydrate alone is not keto: lean chicken gets most of its energy from protein.
  assert.ok(!of(["chickenBreast", "chicken", 1, "", 140]).includes("keto"));
  assert.ok(of(egg, ["butter", "butter", 10, "g", 10]).includes("keto"));
  assert.ok(!of(oats).includes("keto"));
});

test("every library recipe can be kept in the recipe book as it is, under its own id and name", () => {
  const all = libraryRecipes();
  assert.equal(new Set(all.map((r) => r.id)).size, all.length);
  assert.equal(new Set(all.map((r) => r.title.toLowerCase())).size, all.length);
  for (const r of all) {
    assert.ok(RecipeToSave.safeParse(r).success, r.id);
    assert.ok(r.perServing.kcal > 0 && r.meals.length > 0, r.id);
    assert.doesNotMatch(JSON.stringify(r), /[—–]/, r.id);
  }
});

test("the library is open to every member and to nobody else", () => {
  assert.equal(mayBrowseRecipes({ isMember: true, isAdmin: true }), true);
  assert.equal(mayBrowseRecipes({ isMember: true, isAdmin: false }), true);
  assert.equal(mayBrowseRecipes({ isMember: false, isAdmin: false }), false);
});
