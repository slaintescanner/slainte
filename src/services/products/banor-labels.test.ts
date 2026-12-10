import { test } from "node:test";
import assert from "node:assert/strict";
import { BANOR_LABELS } from "./banor-labels";
import { calculateCosmeticScore, isCosmeticProduct } from "../score/cosmeticScore";
import type { Product } from "./types";

const expected = [92, 88, 91, 92, 82];
BANOR_LABELS.forEach((label, index) => {
  test(`${label.name} scores its published INCI with every ingredient rated`, () => {
    const product: Product = {
      id: label.shopifyId, barcode: "", name: label.name, brand: "Bánór",
      category: "Cosmetics", ingredientsText: label.ingredientsText,
      additives: [], nutriments: {}, organic: false, source: "brand_published",
    };
    assert.equal(isCosmeticProduct(product), true);
    const result = calculateCosmeticScore(product);
    assert.ok(result);
    assert.equal(result.score, expected[index]);
    assert.equal(result.band, "Excellent");
    assert.equal(result.unratedCount, 0);
  });
});
