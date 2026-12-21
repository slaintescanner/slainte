import { test } from "node:test";
import assert from "node:assert/strict";
import { productOneLiner } from "./oneLiner";
import { productSummary } from "./productSummary";
import type { Product } from "@/services/products/types";

const CANS = ["5391546010048", "5391546010079", "330540010079", "5391546010093", "5391546010055", "5391546010109"];

test("Irish Craft Soda cans carry their own lines, never the generic water one", () => {
  for (const barcode of CANS) {
    const line = productOneLiner({ barcode, name: "Soda" } as Product, { score: 45 } as never);
    assert.doesNotMatch(line, /carbonated water|at the heart/i, barcode);
    assert.match(line, /teaspoons/, barcode);
    assert.doesNotMatch(line + productSummary(barcode), /[—–]/, barcode);
    assert.ok(productSummary(barcode), barcode);
  }
});
