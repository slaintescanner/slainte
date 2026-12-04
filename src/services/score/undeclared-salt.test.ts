import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData, usesZeroSaltDefault } from "./foodScore";
import { buildNutrientPanel } from "./nutrientPanel";

const oats: Product = {
  id: "kilbeggan-oats",
  barcode: "5391528850999",
  name: "Organic Jumbo Oats",
  brand: "Kilbeggan",
  category: "breakfast cereal",
  ingredientsText: "100% organic wholegrain jumbo oats",
  additives: [],
  novaGroup: 1,
  nutriments: {
    energyKcal100g: 372,
    sugars100g: 1,
    saturatedFat100g: 1.2,
    fibre100g: 9,
    protein100g: 12,
  },
  organic: true,
  source: "label_photo",
};

describe("undeclared salt on plain single-ingredient foods", () => {
  it("scores plain oats exactly as if the label declared 0 g salt", () => {
    const declared = { ...oats, nutriments: { ...oats.nutriments, salt100g: 0 } };
    assert.equal(meetsFoodMinimumData(oats), true);
    assert.equal(usesZeroSaltDefault(oats), true);
    const actual = calculateFoodScore(oats);
    const expected = calculateFoodScore(declared);
    assert.equal(actual.score, expected.score);
    assert.deepEqual(actual.nutrition, expected.nutrition);
    assert.equal(actual.confidence, "Moderate");
  });

  it("still requires declared salt for processed, multi-ingredient foods", () => {
    const cereal: Product = {
      ...oats,
      name: "Honey Nut Cereal",
      ingredientsText: "Wholegrain oats, sugar, honey, flavouring",
      novaGroup: 4,
      organic: false,
    };
    assert.equal(meetsFoodMinimumData(cereal), false);
    assert.equal(usesZeroSaltDefault(cereal), false);
  });

  it("does not replace a declared salt figure", () => {
    const declared = { ...oats, nutriments: { ...oats.nutriments, salt100g: 0.4 } };
    assert.equal(meetsFoodMinimumData(declared), true);
    assert.equal(usesZeroSaltDefault(declared), false);
    assert.equal(calculateFoodScore(declared).nutrition.components.salt, 1);
    assert.equal(calculateFoodScore(oats).nutrition.components.salt, 0);
  });

  it("still requires energy, sugars and saturated fat", () => {
    const noSugar = { ...oats, nutriments: { ...oats.nutriments, sugars100g: undefined } };
    assert.equal(meetsFoodMinimumData(noSugar), false);
  });

  it("labels the scoring assumption in the nutrient panel", () => {
    const result = calculateFoodScore(oats);
    const panel = buildNutrientPanel(oats, result, undefined, true);
    const salt = [...panel.negatives, ...panel.positives].find((row) => row.key === "salt");
    assert.equal(salt?.value, "0 g");
    assert.equal(salt?.verdict, "Not declared, scored as 0 g");
  });
});
