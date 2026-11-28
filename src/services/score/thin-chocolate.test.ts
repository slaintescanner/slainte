import { it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

it("a chocolate record with a one-line ingredient list does not get the whole-food minimum of 55", () => {
  const bar = {
    id: "aero", barcode: "", name: "Aero chocolate 165", brand: "Nestlé", category: "chocolate",
    organic: false, additives: [], source: "test", ingredientsText: "smooth bubbly milk chocolate",
    nutriments: { energyKcal100g: 540, fat100g: 31, saturatedFat100g: 17.7, sugars100g: 56.7, protein100g: 6, salt100g: 0.2 },
  } as Product;
  assert.ok(calculateFoodScore(bar).score < 50);
});

import { resolveFoodCategory as resolveCat } from "./nutriScore2023";
import { isDrinkProduct as isDrink } from "./macros";
it("a festive 'foods and drinks' tag does not make a chocolate calendar a drink", () => {
  const tags = ["christmas foods and drinks", "chocolate advent calendars"];
  assert.notEqual(resolveCat("milk", tags), "beverage");
  assert.equal(isDrink({ name: "Kinder Advent Calendar", nutriments: { categoryTags: tags } }), false);
});
