import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateCosmeticScore } from "./cosmeticScore";
import { ingredientSummaryFor } from "./productSummary";

const base = { id: "t", additives: [], organic: false, source: "test" as const, nutriments: {} };

test("a moisturiser summary says what it is in plain words and names the flagged ingredients", () => {
  const cream: Product = {
    ...base,
    barcode: "5011451103948",
    name: "Replenishing Rich Moisturiser",
    brand: "Simple",
    category: "personal care",
    ingredientsText: "aqua, glycerin, coco-caprylate/ caprate, polyglyceryl-3 methylglucose distearate, ethylhexyl methoxycinnamate, stearyl alcohol, niacinamide, butyl methoxydibenzoylmethane, polyacrylamide, stearic acid, panthenol, caprylyl glycol, c13-14 isoparaffin, phenoxyethanol, laureth-7, disodium edta, sodium hydroxide, pantolactone, tocopheryl acetate, bht, bisabolol, citric acid, pentylene glycol, urea, lactic acid, sodium lactate, serine, sorbitol, sodium chloride, allantoin.",
  };
  const result = calculateCosmeticScore(cream);
  assert.ok(result);
  const summary = ingredientSummaryFor(cream, result);
  assert.ok(summary);
  assert.match(summary, /^A rich moisturiser, a thick cream you rub into your skin/);
  assert.match(summary, /mostly water and glycerin/);
  assert.match(summary, /sun filters and vitamins B3, B5 and E/);
  assert.match(summary, /two ingredients we flag: ethylhexyl methoxycinnamate \(a sun filter\) and BHT/);
  assert.doesNotMatch(summary, /aqua/i);
});

test("an unflagged wash is described without inventing a problem", () => {
  const wash: Product = {
    ...base,
    barcode: "0000000000001",
    name: "Gentle Body Wash",
    brand: "Test",
    category: "personal care",
    ingredientsText: "aqua, glycerin, sodium chloride, citric acid",
  };
  const result = calculateCosmeticScore(wash);
  assert.ok(result);
  const summary = ingredientSummaryFor(wash, result) ?? "";
  assert.match(summary, /^A body wash for the shower\./);
  assert.match(summary, /Nothing in it is flagged/);
});
