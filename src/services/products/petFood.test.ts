import { test } from "node:test";
import assert from "node:assert/strict";
import { isPetFood } from "./petFood";
import { mapOffProduct } from "./openFoodFactsAdapter";
import { meetsFoodMinimumData } from "../score/foodScore";
import { profileOf } from "../recommend/engine";
import type { Product } from "./types";

const pet: Product = { id: "7612100066683", barcode: "7612100066683", name: "Adult Cat Food", brand: "James Wellbeloved", category: "food", ingredientsText: "Chicken, rice, minerals", nutriments: { energyKcal100g: 350, sugars100g: 1, saturatedFat100g: 2, salt100g: 0.3 }, additives: [], organic: false, source: "open_food_facts" };
test("pet food is excluded even with a complete human-food nutrition panel", () => {
  assert.equal(meetsFoodMinimumData(pet), false);
  assert.equal(profileOf(pet), null);
});
test("source imports reject pet food before category mapping", () => {
  assert.equal(mapOffProduct(pet.barcode, { product_name: "Chicken Dinner", categories_tags: ["en:pet-food"], brands: "Store brand" }), null);
});
test("pet food names and dedicated brands are excluded", () => {
  for (const input of [{ name: "Dog Treats" }, { category: "cat food" }, { brand: "Purina", name: "Chicken Dinner" }]) assert.equal(isPetFood(input), true);
});
test("human foods with similar wording are retained", () => {
  for (const name of ["Feasters Hot Dog", "Puppy Dog Mini Hot Dog", "Hush Puppy Mix", "Candy Kittens", "Fish Sauce"]) assert.equal(isPetFood({ name }), false);
  assert.equal(isPetFood({ brand: "Felix", name: "Tomato Ketchup" }), false);
  assert.equal(isPetFood({ name: "Feasters Hot Dog", category: "food" }), false);
  assert.equal(isPetFood({ name: "Salmon Wellington", categoryTags: ["fish food"] }), false);
  assert.equal(isPetFood({ name: "Pet Toothpaste", categoryTags: ["open pet food facts", "non pet food products"] }), false);
});
test("incomplete food cannot become a scored swap", () => {
  assert.equal(profileOf({ ...pet, name: "Breakfast Cereal", brand: "Store", nutriments: { energyKcal100g: 350 } }), null);
});