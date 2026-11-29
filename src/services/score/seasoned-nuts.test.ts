import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "./foodScore";

const sweetChilliPistachios: Product = {
  id: "4069366291558",
  barcode: "4069366291558",
  name: "Sweet Chilli Pistachios",
  brand: "Specially Selected",
  category: "nuts and seeds",
  ingredientsText:
    "PISTACHIO NUTS (96%), Maltodextrin, Salt, CHILLI (0.5%), Paprika, Garlic, Onion, Acid: Malic Acid; Sugar, Yeast Extract, Distilled White Vinegar, Flavouring.",
  additives: [],
  organic: false,
  source: "label_photo",
  nutriments: {
    energyKcal100g: 609,
    fat100g: 50,
    saturatedFat100g: 6.5,
    carbohydrates100g: 11.5,
    sugars100g: 6.3,
    fibre100g: 8.8,
    protein100g: 23.8,
    salt100g: 1.47,
    fruitVegetablePulse100g: 96,
  },
};

describe("seasoned nuts", () => {
  it("scores sweet chilli pistachios as nuts rather than a sauce", () => {
    assert.equal(meetsFoodMinimumData(sweetChilliPistachios), true);
    const result = calculateFoodScore(sweetChilliPistachios);
    assert.equal(result.nutrition.components.fruitVegetablePulse, 5);
    assert.equal(result.score, 64);
    assert.equal(result.band, "Good");
  });

  it("still caps an actual sweet chilli sauce with the same panel", () => {
    const result = calculateFoodScore({
      ...sweetChilliPistachios,
      name: "Sweet Chilli Sauce",
      category: "sauces",
    });
    assert.equal(result.score, 49);
    assert.equal(result.band, "Poor");
  });

  it("scores a complete photographed label even when its category is missing", () => {
    const product = { ...sweetChilliPistachios, category: undefined };
    assert.equal(meetsFoodMinimumData(product), true);
    assert.equal(calculateFoodScore(product).score, 64);
  });

  it("scores a photographed drink by its name when its category is missing", () => {
    const drink: Product = {
      id: "4069365720493",
      barcode: "4069365720493",
      name: "Carbonated, Sweetened Berry Infusion Drink with Added Vitamin C, Calcium and Magnesium",
      ingredientsText:
        "Carbonated Water, Cane Sugar, Calcium Citrate Malate, Magnesium Citrate, Dried Apple Extract, Dried Blackberry Leaf Extract, Dried Hibiscus Extract, Dried Elderberry Extract, Dried Blackberry Extract, Acidity Regulator: Ascorbic Acid; Flavouring, Kombucha Culture, Acid: Citric Acid; Sea Salt, Green Tea Extract.",
      additives: [],
      organic: false,
      source: "label_photo",
      nutriments: {
        energyKcal100g: 17,
        fat100g: 0,
        saturatedFat100g: 0,
        carbohydrates100g: 4,
        sugars100g: 3,
        fibre100g: 0,
        protein100g: 0.2,
        salt100g: 0.05,
      },
    };
    assert.equal(meetsFoodMinimumData(drink), true);
    assert.equal(calculateFoodScore(drink).score, 74);
  });
});
