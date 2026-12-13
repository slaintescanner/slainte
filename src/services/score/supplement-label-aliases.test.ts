import { test } from "node:test";
import assert from "node:assert/strict";
import { assessSupplementIngredients, calculateSupplementScore } from "./supplementScore";
import type { Product } from "@/services/products/types";

for (const name of ["Sodium Carbonates", "Beetroot Juice Powder", "Beetroot Juice From Concentrate"]) {
  test(`${name} is assessed rather than left unrated`, () => {
    const items = assessSupplementIngredients(name);
    assert.equal(items.length, 1);
    assert.equal(items[0]?.known, true);
    assert.equal(items[0]?.concern, "none");
  });
}

test("recognising the declared colour and fizz ingredients adds no scoring deduction", () => {
  const base: Product = {
    id: "test", barcode: "test", name: "Vitamin C Effervescent Tablets",
    ingredientsText: "Citric Acid, Ascorbic Acid, Sucralose", additives: [],
    organic: false, source: "test", nutriments: {},
  };
  const original = calculateSupplementScore(base);
  const completed = calculateSupplementScore({
    ...base, ingredientsText: `${base.ingredientsText}, Sodium Carbonates, Beetroot Juice Powder, Beetroot Juice From Concentrate`,
  });
  assert.ok(original);
  assert.ok(completed);
  assert.equal(completed.unratedCount, 0);
  assert.equal(completed.score, original.score);
});

const retailerLabelCases = [
  ["Polivinylpyrrolidone", "low"],
  ["E 1521", "moderate"],
  ["Cupric sulphate", "none"],
  ["Sodium molybdate", "none"],
  ["Evening Primrose Oil", "none"],
  ["Flaxseed Oil", "none"],
  ["Mannitol", "low"],
  ["Steviol Glycosides from Stevia", "moderate"],
  ["Fructose", "moderate"],
  ["E 464", "none"],
  ["E 1200", "low"],
  ["Beetroot Red", "none"],
  ["Black Carrot Powder", "none"],
  ["Carotenes", "none"],
  ["E 170", "none"],
  ["Xanthan Gum", "low"],
  ["Natural Rice Extract", "low"],
  ["NuMag", "low"],
  ["Cross-Linked Sodium Carboxymethlycellulose", "low"],
  ["Dl-Alpha- Tocopheryl Acetate", "low"],
  ["Beta- carotene", "none"],
  ["palm", "low"],
  ["Co-Enzyme Q10", "none"],
  ["Inulin", "none"],
  ["Caffeine", "none"],
  ["Potassium Sorbate", "none"],
] as const;

for (const [name, concern] of retailerLabelCases) {
  test(`${name} has a retailer-label assessment`, () => {
    const items = assessSupplementIngredients(name);
    assert.equal(items.length, 1);
    assert.equal(items[0]?.known, true);
    assert.equal(items[0]?.concern, concern);
  });
}

test("functional headings and allergy-source qualifiers are not counted as ingredients", () => {
  assert.deepEqual(assessSupplementIngredients("Acidity Regulators, Sweeteners, Antioxidants, Coating"), []);
  assert.deepEqual(assessSupplementIngredients("FISH), II) Sulfate, Nano"), []);
});

test("a decimal comma does not split a declared fruit colour", () => {
  const items = assessSupplementIngredients("Orange Juice in Powder - 0,1%");
  assert.equal(items.length, 1);
  assert.equal(items[0]?.known, true);
  assert.equal(items[0]?.group, "Fruit or vegetable colour");
});
