import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { isConfectionery } from "./nutrientPanel";
import type { Product } from "@/services/products/types";

const p = (name: string): Product => ({ name, nutriments: {} } as unknown as Product);

describe("confectionery never earns a protein badge", () => {
  test("chocolate and festive packs count as confectionery", () => {
    assert.equal(isConfectionery(p("Reese's Peanut Butter Selection Box")), true);
    assert.equal(isConfectionery(p("Kinder Advent Calendar")), true);
    assert.equal(isConfectionery(p("Stitch Disney Advent")), true);
    assert.equal(isConfectionery(p("Fruit Adventure")), false);
    assert.equal(isConfectionery(p("Mars Selection Box")), true);
  });
  test("protein products and plain foods do not", () => {
    assert.equal(isConfectionery(p("Chocolate Protein Shake")), false);
    assert.equal(isConfectionery(p("Greek Yoghurt")), false);
  });
});

import { claimsPalmOilFree } from "./summary";
test("palm oil free claim needs a claim and no palm on the label", () => {
  const base = { barcode: "1", name: "x", nutriments: {} } as never as import("@/services/products/types").Product;
  assert.equal(claimsPalmOilFree({ ...base, nutriments: { labels: ["en:no-palm-oil"] }, ingredientsText: "sugar, cocoa butter" } as never), true);
  assert.equal(claimsPalmOilFree({ ...base, ingredientsText: "sugar, cocoa butter" } as never), false);
  assert.equal(claimsPalmOilFree({ ...base, nutriments: { labels: ["en:no-palm-oil"] }, ingredientsText: "sugar, palm fat" } as never), false);
});
