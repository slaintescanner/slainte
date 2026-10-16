import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { productOneLiner } from "./oneLiner";

const grenade = {
  barcode: "5060221205000",
  name: "Carb Killa Chocolate Chip Salted Caramel Protein Bar",
  brand: "Grenade",
  category: "protein bars",
  ingredientsText:
    "Milk protein, bovine collagen hydrolysate, humectant (glycerol), milk chocolate with sweetener (13%) (sweetener: maltitol; cocoa butter, whole milk powder, cocoa mass, emulsifier: soy lecithin), palm fat, soy crisps, sweetener (sucralose)",
  additives: ["E422", "E965", "E322", "E955"],
  nutriments: {
    energyKcal100g: 383,
    sugars100g: 3.4,
    saturatedFat100g: 9.3,
    fat100g: 18,
    salt100g: 0.4,
    protein100g: 33,
    fibre100g: 3,
  },
  source: "test",
} as unknown as Product;

describe("chocolate-style protein bars", () => {
  it("are capped at 24, the chocolate bar ceiling", () => {
    assert.ok(calculateFoodScore(grenade).score <= 24);
  });
  it("get the protein clothing line", () => {
    assert.equal(productOneLiner(grenade, calculateFoodScore(grenade)),
      "A chocolate bar in protein clothing.",
    );
  });
});
