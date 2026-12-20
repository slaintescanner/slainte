import { test } from "node:test";
import assert from "node:assert/strict";
import { singleIngredientFood, withTraceSaturates } from "./shopPlainFood";

test("a plainly named fresh food is its own single ingredient", () => {
  assert.equal(singleIngredientFood("SuperValu Fresh Irish Whole Milk (2 L)"), "Milk");
  assert.equal(singleIngredientFood("SuperValu Large Fresh Irish Eggs (12 Piece)"), "Eggs");
  assert.equal(singleIngredientFood("Boyne Valley Honey Squeezy (500 g)"), "Honey");
  assert.equal(singleIngredientFood("SuperValu Fresh Irish Chicken Fillets (500 g)"), "Chicken");
  assert.equal(singleIngredientFood("Signature Tastes 5oz Beef Striploin Steaks (400 g)"), "Beef");
  assert.equal(singleIngredientFood("Loose Skin-on Salmon Darnes (1 kg)"), "Salmon");
  assert.equal(singleIngredientFood("SuperValu Olive Oil (1 L)"), "Olive oil");
});

test("made-up or mixed products still need their own ingredient list", () => {
  for (const name of [
    "Cadbury Dairy Milk (110 g)",
    "Alpro Oat Milk (1 L)",
    "Avonmore Chocolate Milk (500 ml)",
    "Cadbury Creme Eggs (5 Piece)",
    "Honey & Mustard Dressing",
    "Honey Nut Cornflakes",
    "Marinated Chicken Fillets (400 g)",
    "Chicken Curry (1 kg)",
    "Breaded Cod Fillets",
    "Smoked Salmon Fillets",
    "Spelt & Honey Bread",
  ])
    assert.equal(singleIngredientFood(name), null, name);
});

test("saturates left off a near fat-free panel are read as at most the fat", () => {
  assert.deepEqual(withTraceSaturates({ fat_100g: 0.1, sugars_100g: 22.8 }), {
    fat_100g: 0.1,
    sugars_100g: 22.8,
    "saturated-fat_100g": 0.1,
  });
  assert.equal(
    withTraceSaturates({ fat_100g: 3, sugars_100g: 5 })["saturated-fat_100g"],
    undefined,
  );
  assert.equal(
    withTraceSaturates({ fat_100g: 0.2, "saturated-fat_100g": 0 })["saturated-fat_100g"],
    0,
  );
});
