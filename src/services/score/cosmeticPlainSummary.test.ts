import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateCosmeticScore } from "./cosmeticScore";
import { ingredientSummaryFor } from "./productSummary";

const base = { id: "t", additives: [], organic: false, source: "test" as const, nutriments: {} };

test("a summary explains the score by what the flagged ingredients are for, without label names", () => {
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
  assert.equal(summary, "Glycerin and niacinamide lead the list, but a sun filter and a preservative cost it most of its points. Some sun filters are marked down while their safety is still under review.");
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
  assert.equal(summary, "Glycerin and salt lead the list. There is no added scent or colour, and none of its 4 ingredients is marked down.");
});

test("a wash flagged only for scent and a preservative says so in everyday words", () => {
  const wash: Product = {
    ...base,
    barcode: "0000000000002",
    name: "Deep Cleaning Face Wash",
    brand: "Test",
    category: "personal care",
    ingredientsText: "aqua, glycerin, sodium chloride, panthenol, phenoxyethanol, parfum, coumarin",
  };
  const result = calculateCosmeticScore(wash);
  assert.ok(result);
  const summary = ingredientSummaryFor(wash, result) ?? "";
  assert.equal(summary, "Glycerin and salt lead the list, then a preservative and added scent take the shine off. Sláinte marks down preservatives that EU rules cap or that are known to irritate skin.");
  assert.doesNotMatch(summary, /phenoxyethanol|coumarin|parfum/i);
});

test("a product with only minor marks says so instead of claiming a clean sheet", () => {
  const cleanser: Product = {
    ...base,
    barcode: "0000000000003",
    name: "Refreshing Cleanser",
    brand: "Test",
    category: "personal care",
    ingredientsText: "water, glycerin, butylene glycol, disodium EDTA, citric acid",
  };
  const result = calculateCosmeticScore(cleanser);
  assert.ok(result);
  assert.equal(
    ingredientSummaryFor(cleanser, result),
    "Glycerin leads the list, with no added scent or colour. Two minor ingredients carry a small mark each, which trims a few points.",
  );
});

test("a low score with several moderate flags is not described as losing only a few points", () => {
  const wash: Product = {
    ...base,
    barcode: "0000000000004",
    name: "Face Wash",
    category: "personal care",
    ingredientsText: "aqua, sodium lauryl sulfate, phenoxyethanol, ethylparaben, methylparaben, sodium benzoate, potassium sorbate, benzyl alcohol, ci 42090, ci 19140, parfum",
  };
  const result = calculateCosmeticScore(wash);
  assert.ok(result);
  assert.equal(result.score, 44);
  const summary = ingredientSummaryFor(wash, result) ?? "";
  assert.equal(summary, "Preservatives, added colour and added scent take most of its points. Sláinte marks down preservatives that EU rules cap or that are known to irritate skin.");
  assert.doesNotMatch(summary, /a few|fine|safe/i);
});

test("plants are named in everyday words, and the line carries no sign-off", () => {
  const balm: Product = {
    ...base,
    barcode: "0000000000005",
    name: "Hand Balm",
    category: "personal care",
    ingredientsText: "Butyrospermum Parkii (Shea) Butter, Cocos Nucifera (Coconut) Oil, Cera Alba, Tocopherol, Parfum, Limonene, Linalool",
  };
  const result = calculateCosmeticScore(balm);
  assert.ok(result);
  const summary = ingredientSummaryFor(balm, result) ?? "";
  assert.equal(summary, "Shea butter and coconut oil lead the list, then added scent takes a few points off. Scent is marked down because it is among the most common causes of skin allergy.");
  assert.doesNotMatch(summary, /scratch|grand|fussy|basket|butyrospermum|parfum/i);
});

test("a top score says what earned it, instead of only that nothing is marked down", () => {
  const cleanser: Product = {
    ...base,
    barcode: "0000000000006",
    name: "Rice Face Cleanser",
    category: "personal care",
    ingredientsText: "water, potassium cocoyl glycinate, coco-glucoside, allantoin",
  };
  const result = calculateCosmeticScore(cleanser);
  assert.ok(result);
  assert.equal(result.score, 100);
  assert.equal(
    ingredientSummaryFor(cleanser, result),
    "No added scent or colour, and none of its 4 ingredients is marked down.",
  );
});
