import { test } from "node:test";
import assert from "node:assert/strict";
import { classifyCategory } from "./categories";

test("alcoholic drinks are kept and filed as alcohol", () => {
  assert.equal(classifyCategory({ productName: "Smirnoff Vodka" }).category, "alcoholic_drinks");
});

test("alcohol-free beer is filed as a drink, not alcohol", () => {
  assert.equal(classifyCategory({ productName: "0% Lager" }).category, "beverages");
});

test("wine gums are not alcohol", () => {
  assert.notEqual(classifyCategory({ productName: "Wine Gums" }).category, "alcoholic_drinks");
});

test("household cleaners are kept as household cleaning", () => {
  assert.equal(classifyCategory({ productName: "Fairy Washing Up Liquid" }).category, "household_cleaning");
});

test("an unmatched food with a full nutrition panel gets the general food category", () => {
  assert.equal(classifyCategory({ productName: "Orange Giant Buttons", hasNutrition: true }).category, "food");
});

test("pulses and vegetables are never filed as sweets because of the letters gum", () => {
  for (const tags of [["en:legumes"], ["legums"], ["plant based foods", "legumes and their products", "lentils"]]) {
    assert.notEqual(classifyCategory({ categoryTags: tags, productName: "Lentilhas", brand: "Campo Largo", hasNutrition: true }).category, "sweets");
  }
  assert.notEqual(classifyCategory({ productName: "Chips de légumes", hasNutrition: true }).category, "sweets");
  for (const tags of [["gummi candies"], ["Winegums"], ["chewing gum"], ["fruit gums"], ["confectioneries"]]) {
    assert.equal(classifyCategory({ categoryTags: tags, productName: "Happy", brand: "Haribo", hasNutrition: true }).category, "sweets");
  }
});
