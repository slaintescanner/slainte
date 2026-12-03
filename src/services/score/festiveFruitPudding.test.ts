import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import {
  declaredFruitAndNutPercent,
  festiveFruitPuddingCeiling,
} from "./festiveFruitPudding";

const pudding: Product = {
  id: "4069366158585",
  barcode: "4069366158585",
  name: "Irish Vintage Christmas Pudding",
  brand: "Specially Selected",
  category: "dessert",
  ingredientsText: "SULTANAS (37%), Sugar, Wheat Flour, Rapeseed Oil, GLACÉ CHERRIES (4.5%) (Cherries, Glucose-Fructose Syrup, Sugar), Water, Pasteurised Egg, WALNUTS (2.5%), BRANDY (2.5%), CURRANTS (1%), RAISINS (1%), Lemon Juice, Partially Inverted Sugar Syrup, Salt, Preservative: Calcium Propionate",
  additives: [],
  nutriments: {
    energyKcal100g: 333,
    fat100g: 10,
    saturatedFat100g: 1,
    carbohydrates100g: 55.3,
    fibre100g: 5.1,
    protein100g: 3,
    salt100g: 0.15,
    sugars100g: 44.2,
    categoryTags: ["desserts", "christmas pudding"],
  },
  organic: false,
  source: "label_photo",
};

describe("fruit-rich Christmas pudding", () => {
  test("the Carlow pudding scores 37 Poor from its declared label", () => {
    assert.equal(declaredFruitAndNutPercent(pudding.ingredientsText ?? ""), 46);
    assert.equal(festiveFruitPuddingCeiling(pudding), 37);
    const result = calculateFoodScore(pudding);
    assert.equal(result.score, 37);
    assert.equal(result.band, "Poor");
  });

  test("the exact ceiling varies across the approved 34 to 38 range", () => {
    const lighter = {
      ...pudding,
      ingredientsText: "SULTANAS (60%), Wheat Flour, Rapeseed Oil",
      nutriments: { ...pudding.nutriments, sugars100g: 35, saturatedFat100g: 0.5, salt100g: 0.1 },
    };
    const heavier = {
      ...pudding,
      ingredientsText: "SULTANAS (40%), Sugar, Butter",
      nutriments: { ...pudding.nutriments, sugars100g: 55, saturatedFat100g: 8, salt100g: 0.6 },
    };
    assert.equal(festiveFruitPuddingCeiling(lighter), 38);
    assert.equal(festiveFruitPuddingCeiling(heavier), 34);
  });

  test("a Christmas pudding below 40% declared fruit and nuts keeps the 24 Bad cap", () => {
    const sparse = {
      ...pudding,
      ingredientsText: "Sugar, Wheat Flour, SULTANAS (20%), Rapeseed Oil",
    };
    assert.equal(festiveFruitPuddingCeiling(sparse), null);
    assert.equal(calculateFoodScore(sparse).score, 24);
  });

  test("mince pies are not eligible for the pudding rule", () => {
    const mincePies = { ...pudding, name: "All Butter Mince Pies", nutriments: { ...pudding.nutriments, categoryTags: ["mince pies"] } };
    assert.equal(festiveFruitPuddingCeiling(mincePies), null);
  });
});
