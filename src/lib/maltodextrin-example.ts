import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";

export const maltodextrinSource = "https://www.myprotein.ie/p/sports-nutrition/100-maltodextrin-carbs/10530114/";
// Manufacturer label checked 7 October 2026. Fibre is not declared: leave it absent.
// No NOVA classification has been independently verified, so do not assign one.
export const maltodextrinExample: Product = {
  id: "journal-myprotein-maltodextrin",
  barcode: "",
  name: "100% Maltodextrin Carbs",
  brand: "Myprotein",
  category: "Sports carbohydrate powders",
  ingredientsText: "Maltodextrin (100%)",
  additives: [],
  nutriments: {
    energyKcal100g: 400,
    fat100g: 0,
    saturatedFat100g: 0,
    sugars100g: 7,
    protein100g: 0,
    salt100g: 0,
  },
  organic: false,
  source: maltodextrinSource,
};
export const maltodextrinCarbohydrate100g = 95;
export const maltodextrinExampleScore = meetsFoodMinimumData(maltodextrinExample)
  ? calculateFoodScore(maltodextrinExample)
  : null;