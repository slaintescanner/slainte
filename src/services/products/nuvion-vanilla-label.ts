import type { Product } from "./types";
import { calculateFoodScore, meetsFoodMinimumData } from "../score/foodScore";

/** Owner-supplied Nuvion Vanilla nutrition screenshot. No retail barcode was shown.
 * Keep this homepage example separate from the reviewed Unflavoured barcode floor.
 * Pack declares 1566 kJ / 369 kcal and 26 g protein per 30 g serving.
 */
export const NUVION_VANILLA_LABEL: Product = {
  id: "nuvion-vanilla-label-example",
  barcode: "",
  name: "Vanilla Whey Protein",
  brand: "Nuvion Nutrition",
  category: "whey protein powder",
  source: "owner supplied nutrition screenshot",
  ingredientsText: "WHEY PROTEIN POWDER (MILK) (WHEY PROTEIN CONCENTRATE, WHEY PROTEIN ISOLATE, Emulsifier: Sunflower and SOYA LECITHIN), Natural Flavouring, Sweetener: Sucralose.",
  additives: ["E322", "E955"],
  organic: false,
  nutriments: {
    energyKcal100g: 369,
    fat100g: 0.9,
    saturatedFat100g: 0.5,
    carbohydrates100g: 13,
    sugars100g: 4.6,
    fibre100g: 0,
    protein100g: 86,
    salt100g: 0.3,
    servingSize: "30 g",
  },
};

export const NUVION_VANILLA_SCORE = meetsFoodMinimumData(NUVION_VANILLA_LABEL)
  ? calculateFoodScore(NUVION_VANILLA_LABEL).score
  : null;