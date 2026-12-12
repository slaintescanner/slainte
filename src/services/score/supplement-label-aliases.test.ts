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