import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { dynamicOneLiner, dynamicSummary, usesDynamicCopy } from "./dynamicCopy";

const oats: Product = {
  id: "t", barcode: "0000000000001", name: "Porridge Oats", brand: "Test Mill",
  ingredientsText: "100% Wholegrain Rolled Oats",
  nutriments: { energyKcal100g: 371, fat100g: 5.8, saturatedFat100g: 1, carbohydrates100g: 64, sugars100g: 0.9, fibre100g: 8.3, protein100g: 11, salt100g: 0.01 },
  additives: [], organic: false, source: "test", createdAt: "2026-12-03T09:00:00Z",
};

test("only products added after the cutoff use dynamic copy", () => {
  assert.equal(usesDynamicCopy(oats), true);
  assert.equal(usesDynamicCopy({ ...oats, createdAt: "2026-11-01T09:00:00Z" }), false);
  assert.equal(usesDynamicCopy({ ...oats, createdAt: "2026-11-01T09:00:00Z", lastScannedAt: "2026-12-03T09:00:00Z" }), true);
  assert.equal(usesDynamicCopy({ ...oats, createdAt: undefined }), false);
});

test("a single-ingredient food is described from its label", () => {
  const score = calculateFoodScore(oats);
  assert.equal(dynamicOneLiner(oats, score), "Just wholegrain rolled oats and nothing else.");
  assert.equal(dynamicSummary(oats, score), "One ingredient: wholegrain rolled oats, with no additives. Per 100 g it has 8.3 g of fibre and 11 g of protein.");
});

test("no label means no dynamic copy", () => {
  const bare = { ...oats, ingredientsText: undefined };
  const score = calculateFoodScore(bare);
  assert.equal(dynamicOneLiner(bare, score), null);
  assert.equal(dynamicSummary(bare, score), null);
});
