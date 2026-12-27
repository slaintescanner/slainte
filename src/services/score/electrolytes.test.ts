import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { isElectrolyteProduct } from "./electrolytes";
import { calculateSupplementScore, isSupplementProduct } from "./supplementScore";
import { profileOf } from "../recommend/engine";

const thirst: Product = {
  id: "0646680793025", barcode: "0646680793025", brand: "Thirst", name: "Orange Electrolyte Drink",
  category: "electrolytes", source: "manufacturer_label", organic: false, additives: ["E330", "E339", "E960"],
  ingredientsText: "Bulking agent (maltodextrin), acidity regulator (citric acid), sodium chloride, magnesium glycinate, potassium chloride, trisodium phosphate, flavour (natural orange flavour), calcium citrate, orange fruit powder, sweetener (steviol glycosides)",
  nutriments: { salt100g: 0.2625, servingSize: "480 ml water mixed with 1 stick (6 g)" },
};

test("Thirst mixes use electrolyte formulation scoring without the 49 drink ceiling", () => {
  assert.equal(isElectrolyteProduct(thirst), true);
  assert.equal(isSupplementProduct(thirst), true);
  const result = calculateSupplementScore(thirst);
  assert.equal(result?.score, 76);
  assert.equal(result?.unratedCount, 0);
  assert.equal(profileOf(thirst)?.score, result?.score);
});
test("active salt and dilution do not alter electrolyte formulation scores", () => {
  assert.equal(calculateSupplementScore({ ...thirst, nutriments: { ...thirst.nutriments, salt100g: 21 } })?.score, 76);
});
test("mineral form and sweetener choice have explicit formulation deductions", () => {
  assert.equal(calculateSupplementScore({ ...thirst, ingredientsText: thirst.ingredientsText?.replace("magnesium glycinate", "magnesium oxide") })?.score, 72);
  assert.equal(calculateSupplementScore({ ...thirst, ingredientsText: thirst.ingredientsText?.replace("steviol glycosides", "sucralose") })?.score, 68);
});
test("Naughty Boy hydration powder qualifies but whey protein and electrolyte water do not", () => {
  assert.equal(isElectrolyteProduct({ ...thirst, brand: "Naughty Boy", name: "Hydration Electrolyte Powder" }), true);
  assert.equal(isElectrolyteProduct({ ...thirst, name: "Cookies & Cream Whey Protein", category: "protein powders" }), false);
  assert.equal(isElectrolyteProduct({ ...thirst, name: "Electrolyte Water", category: "beverage", nutriments: {} }), false);
  assert.equal(isElectrolyteProduct({ ...thirst, name: "Carbohydrate And Electrolyte Endurance Fuel Mix" }), false);
  assert.equal(isElectrolyteProduct({ ...thirst, name: "Oral Rehydration Tablets" }), false);
});
test("a category alone or an incomplete mineral label cannot bypass food scoring", () => {
  assert.equal(isElectrolyteProduct({ ...thirst, ingredientsText: "Water, stevia" }), false);
  assert.equal(calculateSupplementScore({ ...thirst, ingredientsText: `${thirst.ingredientsText ?? ""}, unspecified compound XYZ` }), null);
});

test("the scanned Naughty Boy Citrus Dream formula scores with every named ingredient assessed", () => {
  const product: Product = {
    ...thirst, barcode: "5061071620769", id: "5061071620769", brand: "Naughty Boy", name: "Hydration Citrus Dream Electrolyte Powder",
    ingredientsText: "Taurine, Potassium Citrate, Acid (Malic Acid), Creatine Monohydrate, Flavouring, Magnesium Citrate, Acid (Citric Acid), Anti-Caking Agent (Silicon Dioxide), Sodium Citrate, Pink Himalayan Salt, MitoReds® (Red Beetroot, Carrot, Jujube, Tomato, Pomegranate, Hawthron, Goji Berry, Maqui, Raspberry, Blueberry, Blackberry, Cranberry, Strawberry, Bilberry, Tart Cherry, Elderberry, Acai, Papaya, Pineapple, Grape Skin, Grape Seed, Lemon, Apple, Pear, Watermelon, Grapefruit, Camu Camu, Plum, Blood Orange, MitoPrime®), Sweetener (Stevia), Calcium Carbonate, L-Selenomethionine.",
    nutriments: {},
  };
  assert.equal(isElectrolyteProduct(product), true);
  const result = calculateSupplementScore(product);
  assert.equal(result?.score, 80);
  assert.equal(result?.unratedCount, 0);
  assert.equal(profileOf(product)?.score, result?.score);
});
const REMOVED_ELECTROLYTE_COPY = [
  "Electrolyte mix: scored on formulation",
  "Mineral dose is not a bonus",
  "Maltodextrin filler takes away 16 points",
  "fillers, flow agents or less absorbed forms",
];

test("electrolyte scores show none of the removed formulation note lines", () => {
  const citrusDream: Product = {
    ...thirst, barcode: "5061071620769", id: "5061071620769", brand: "Naughty Boy",
    name: "Hydration Citrus Dream Electrolyte Powder", nutriments: {},
    ingredientsText: "Taurine, Potassium Citrate, Acid (Malic Acid), Creatine Monohydrate, Flavouring, Magnesium Citrate, Acid (Citric Acid), Anti-Caking Agent (Silicon Dioxide), Sodium Citrate, Pink Himalayan Salt, Sweetener (Stevia), Calcium Carbonate, L-Selenomethionine.",
  };
  for (const product of [thirst, citrusDream]) {
    const reasons = calculateSupplementScore(product)?.reasons ?? [];
    for (const removed of REMOVED_ELECTROLYTE_COPY) {
      assert.equal(reasons.some((reason) => reason.includes(removed)), false, `${product.name} still shows "${removed}"`);
    }
  }
});

test("a tub named only Electrolyte is recognised by its dry scoop, and a drink with water is not", () => {
  const tub: Product = {
    ...thirst, barcode: "5060751998044", id: "5060751998044", brand: "Optimum Nutrition", name: "Electrolyte Lemon", category: "nuts", source: "label_photo",
    ingredientsText: "Maltodextrin, Acid (Citric Acid), Sodium Chloride, Potassium Chloride, Flavourings, Tricalcium Phosphate, Magnesium Oxide, Sweetener (Sucralose), Colour (Riboflavins).",
    nutriments: { servingSize: "1 portion (8 g)", energyKcal100g: 0, fat100g: 0 },
  };
  assert.equal(isElectrolyteProduct(tub), true);
  const result = calculateSupplementScore(tub);
  assert.equal(result?.score, 60);
  assert.equal(result?.unratedCount, 0);
  assert.equal(isElectrolyteProduct({ ...tub, nutriments: {} }), false);
  assert.equal(isElectrolyteProduct({ ...tub, ingredientsText: `Water, ${tub.ingredientsText ?? ""}`, nutriments: { servingSize: "500 ml" } }), false);
});
