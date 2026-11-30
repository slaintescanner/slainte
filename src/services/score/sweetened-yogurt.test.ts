import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { productOneLiner } from "./oneLiner";

const getpro: Product = {
  id: "5060360507750",
  barcode: "5060360507750",
  name: "Forest Fruits Yogurt Pouch",
  brand: "Danone GetPRO",
  category: "yogurt",
  ingredientsText:
    "Quark (Milk) (51%), Yoghurt (Milk) (40%), Forest Fruits (6.1%) (Blackberry (2.9%), Strawberry (1.4%), Blueberry (0.8%), Blackcurrant (0.4%), Lingonberry (0.4%), Raspberry (0.2%)), Modified Starch, Magnesium Salt of Citric Acid, Fruit and Vegetable Concentrates (Carrot, Blueberry), Natural Flavourings, Acidity Regulator (Malic Acid), Milk Minerals Concentrate, Thickener (Pectin), Sweeteners (Acesulfame K, Sucralose), Vitamin B9.",
  additives: ["E296", "E440", "E950", "E955"],
  novaGroup: 4,
  organic: false,
  source: "manufacturer_label",
  nutriments: {
    energyKcal100g: 66,
    fat100g: 0.4,
    saturatedFat100g: 0.3,
    carbohydrates100g: 3.6,
    sugars100g: 2.8,
    protein100g: 12,
    salt100g: 0.13,
    fruitVegetablePulse100g: 6.1,
    servingSize: "1 pouch (200 g)",
    categoryTags: ["yogurts", "fermented milk products", "high protein yogurts"],
    labels: ["no added sugar"],
  },
};

test("GetPRO Forest Fruits is capped at 49 Poor and uses the owner-chosen hook", () => {
  const result = calculateFoodScore(getpro);
  assert.equal(result.score, 49);
  assert.equal(result.band, "Poor");
  assert.equal(result.sweetenerCount, 2);
  assert.equal(result.sweetenerPenalty, 12);
  assert.ok(result.additives.every((additive) => additive.evidenceLevel !== "insufficient"));
  assert.deepEqual(result.reasons, [
    "Capped at 49 Poor for heavy processing and 2 artificial sweeteners.",
    "19 ingredients in a yogurt pouch, bulked with modified starch and pectin.",
    "Low sugar (2.8g) is simulated with Acesulfame K and Sucralose.",
    "24g of protein per pouch does not disguise an engineered recipe.",
  ]);
  assert.equal(productOneLiner(getpro, result), "More chemistry than a Leaving Cert exam.");
});

test("a natural high-protein yogurt is not caught by the processed-yogurt cap", () => {
  const natural: Product = {
    ...getpro,
    id: "5099649004246",
    barcode: "5099649004246",
    name: "High Protein Natural Lactose Free Yogurt",
    brand: "Glenisk",
    ingredientsText: "Skimmed Milk, Cultures.",
    additives: [],
    novaGroup: 1,
    nutriments: {
      energyKcal100g: 60,
      fat100g: 0,
      saturatedFat100g: 0,
      carbohydrates100g: 4.6,
      sugars100g: 3.5,
      fibre100g: 0.5,
      protein100g: 10,
      salt100g: 0.08,
      categoryTags: ["yogurts"],
    },
  };
  assert.equal(calculateFoodScore(natural).score > 49, true);
});

test("one artificial sweetener alone does not trigger the double-sweetener cap", () => {
  const oneSweetener: Product = {
    ...getpro,
    barcode: "5000000000000",
    ingredientsText: getpro.ingredientsText?.replace("Acesulfame K, Sucralose", "Sucralose"),
    additives: ["E296", "E440", "E955"],
  };
  const result = calculateFoodScore(oneSweetener);
  assert.equal(result.sweetenerCount, 1);
  assert.equal(result.score > 49, true);
});
