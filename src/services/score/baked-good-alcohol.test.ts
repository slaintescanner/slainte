import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import { isChocolateLedConfectionery } from "./nutrientPanel";
import { productOneLiner } from "./oneLiner";
import type { Product } from "@/services/products/types";

/** A baked good flavoured with a splash of liquor is still a baked good. */
const mincePies = {
  id: "4088600040219",
  barcode: "4088600040219",
  name: "All butter 6 classic mince pies with brandy and cognac",
  brand: "Specially Selected",
  category: "butter",
  ingredientsText:
    "Wheat Flour (Wheat Flour, Calcium Carbonate, Iron, Niacin, Thiamin), BUTTER (15%) (Milk), Sugar, SULTANAS (12%), Bramley Apple Purée, Glucose-Fructose Syrup, CURRANTS (3.5%), Diced Glacé Cherries (Cherries, Glucose-Fructose Syrup, Sugar, Colour: Anthocyanins; Acidity Regulator: Citric Acid%; Preservative: Potassium Sorbate), RAISINS (3%), SWEETENED DRIED CRANBERRIES (1.5%) (Cranberries, Sugar, Sunflower Oil), Sunflower Oil, Whey Powder (Milk), Glacé Mixed Citrus Peel (Orange Peel, Glucose-Fructose Syrup, Lemon Peel, Sugar, Acidity Regulator: Citric Acid), BRANDY (1%), COGNAC (1%), Cider, Dextrose, Acidity Regulator: Citric Acid; Modified Maize Starch, Clementine Juice from Concentrate, Preservative: Acetic Acid; Black Treacle (Invert Sugar Syrup, Cane Molasses), Ground Cinnamon, Raising Agents: Diphosphates, Sodium Carbonates; Ground Nutmeg, Palm Oil, Cornflour, Orange Oil.",
  additives: [],
  nutriments: {
    energyKcal100g: 383,
    fat100g: 14,
    saturatedFat100g: 8.2,
    carbohydrates100g: 61,
    fibre100g: 1.8,
    protein100g: 3.4,
    salt100g: 0.1,
    sugars100g: 31,
    servingSize: "61g",
    categoryTags: ["pies", "mince pies"],
  },
  organic: false,
  source: "open_food_facts",
} as unknown as Product;

/** A chocolate bar the shop filed under snacks. */
const peppermintBark = {
  id: "4069366123866",
  barcode: "4069366123866",
  name: "Peppermint Bark",
  brand: "Moser Roth",
  category: "snacks",
  ingredientsText:
    "DARK CHOCOLATE (56%) (Cocoa Mass, Sugar, Cocoa Butter, Emulsifier: Lecithins (Soya); Flavouring), WHITE CHOCOLATE (38%) (Sugar, Cocoa Butter, Whole Milk Powder, Emulsifier: Lecithins (Soya); Flavouring), Sugar, Glucose, Peppermint Oil, Flavouring, Beetroot Extract. DARK CHOCOLATE CONTAINS COCOA SOLIDS 55% MINIMUM.",
  additives: [],
  nutriments: {
    energyKcal100g: 546.67,
    fat100g: 33.67,
    saturatedFat100g: 20.67,
    carbohydrates100g: 57,
    fibre100g: 4.33,
    protein100g: 5.67,
    salt100g: 0.1,
    sugars100g: 49.67,
    servingSize: "0.25 Pack (30 g)",
    labels: ["fair trade", "fairtrade international"],
  },
  organic: false,
  source: "open_food_facts",
} as unknown as Product;

describe("a splash of liquor in a baked good is not an alcoholic drink", () => {
  test("mince pies are capped as a dense sweet bakery item, not as alcohol", () => {
    const result = calculateFoodScore(mincePies);
    assert.equal(result.score, 24);
    assert.equal(result.band, "Bad");
    assert.equal(
      result.reasons.some((line) => /alcohol/i.test(line)),
      false,
    );
  });

  test("a drink that states its strength is still capped at 20 Bad", () => {
    const stout = {
      ...mincePies,
      barcode: "5000213027738",
      name: "Guinness Draught",
      brand: "Guinness",
      category: "beverage",
      ingredientsText: "Water, Barley, Hops, Yeast",
      nutriments: {
        energyKcal100g: 35,
        sugars100g: 0.2,
        saturatedFat100g: 0,
        salt100g: 0.05,
        fibre100g: 0,
        protein100g: 0.5,
        fat100g: 0,
        carbohydrates100g: 1.7,
      },
    } as unknown as Product;
    const result = calculateFoodScore(stout);
    assert.equal(result.score, 20);
    assert.equal(result.band, "Bad");
    assert.equal(result.reasons.some((line) => /alcohol/i.test(line)), true);
  });
});

describe("a chocolate-led ingredient list is confectionery", () => {
  test("peppermint bark filed as a snack takes the chocolate ceiling", () => {
    const result = calculateFoodScore(peppermintBark);
    assert.equal(result.score, 24);
    assert.equal(result.band, "Bad");
  });

  test("a coated something leads with its own ingredient instead", () => {
    assert.equal(
      isChocolateLedConfectionery({
        name: "Dark Chocolate Coated Ginger",
        brand: "Moser Roth",
        category: "snacks",
        ingredientsText: "GINGER (55%), Sugar, Dark Chocolate (22%) (Cocoa Mass, Sugar)",
        nutriments: {},
      } as unknown as Product),
      false,
    );
    assert.equal(
      isChocolateLedConfectionery({
        name: "Hot Chocolate Powder",
        brand: "Nestlé",
        category: "beverage",
        ingredientsText: "Sugar, Cocoa Powder",
        nutriments: {},
      } as unknown as Product),
      false,
    );
  });
});

describe("the one-liner follows the same rule", () => {
  test("a mince pie is not described as an alcoholic drink", () => {
    const line = productOneLiner(mincePies, calculateFoodScore(mincePies));
    assert.notEqual(line, "Alcohol is the whole health story here.");
  });

  test("a spirit keeps the alcohol line", () => {
    const whiskey = {
      id: "9000000000001",
      barcode: "9000000000001",
      name: "Malt Whiskey",
      brand: "Test Distillery",
      category: "beverage",
      ingredientsText: "Water, malted barley, grain",
      additives: [],
      nutriments: {
        energyKcal100g: 250,
        sugars100g: 0,
        saturatedFat100g: 0,
        salt100g: 0,
        fibre100g: 0,
        protein100g: 0,
        fat100g: 0,
        carbohydrates100g: 0,
      },
      organic: false,
      source: "test",
    } as unknown as Product;
    assert.equal(
      productOneLiner(whiskey, calculateFoodScore(whiskey)),
      "Alcohol is the whole health story here.",
    );
  });
});
