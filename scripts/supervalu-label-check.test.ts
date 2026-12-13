import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanRetailerIngredients, invalidRetailerPanel } from "./supervalu-label-check";
import { assessCosmeticIngredients } from "../src/services/score/cosmeticIngredients";
import { calculateFoodScore } from "../src/services/score/foodScore";

test("explicit retailer origin text is removed without changing ingredients", () => {
  assert.equal(cleanRetailerIngredients("Aqua, Glycerin, Parfum Country Country of Origin France"), "Aqua, Glycerin, Parfum");
  assert.equal(cleanRetailerIngredients("Sugar, Ginger (2%), Citric Acid"), "Sugar, Ginger (2%), Citric Acid");
});
test("per-100 panels are required and contradictory energy is rejected", () => {
  assert.equal(invalidRetailerPanel({ "energy-kcal_100g": 21, sugars_100g: 4.7, carbohydrates_100g: 4.7 }, ["Per 100ml"]), false);
  assert.equal(invalidRetailerPanel({ "energy-kcal_100g": 21, sugars_100g: 47, carbohydrates_100g: 47 }, ["Per 100ml"]), true);
  assert.equal(invalidRetailerPanel({ sugars_100g: 4.7 }, ["Per serving"]), true);
  assert.equal(invalidRetailerPanel({ fat_100g: 2, "saturated-fat_100g": 5 }, ["Per 100g"]), true);
});
for (const name of ["Deceth-3", "Caprlyl Gylcol", "Cetearylalcohol", "2-Amino-3-Hydroxypyridine", "6-Hydroxyindole", "Hydroxybenzomorpholine", "Glyoxal", "Disodium Tetrapropenyl Succinate", "Dimethyl Palmitamine", "2,6-Dicarboxypyridine", "Pa R F U M", "C I T R A L"]) {
  test(`collected cosmetic ingredient is rated: ${name}`, () => {
    const entries = assessCosmeticIngredients(name);
    assert.equal(entries.length, 1);
    assert.equal(entries[0]?.known, true);
  });
}
test("new dye and aldehyde ratings retain sensitivity caution", () => {
  assert.equal(assessCosmeticIngredients("Glyoxal")[0]?.concern, "moderate");
  assert.equal(assessCosmeticIngredients("6-Hydroxyindole")[0]?.concern, "moderate");
});
test("imported shandy keeps the owner's soft-drink cap with its beverage category", () => {
  const score = calculateFoodScore({
    id: "", barcode: "", name: "Club Rock Shandy 500ml", brand: "Club", category: "beverages",
    ingredientsText: "Carbonated Water, Orange Fruit from Concentrate (5%), Sugar, Lemon Juice from Concentrate (1%), Citric Acid, Sweeteners (Acesulfame K, Sucralose)",
    nutriments: { energyKcal100g: 21, fat100g: 0, saturatedFat100g: 0, sugars100g: 4.7, protein100g: 0, salt100g: 0.06 },
    additives: [], organic: false, source: "label_verified",
  });
  assert.ok(score.score <= 49);
});