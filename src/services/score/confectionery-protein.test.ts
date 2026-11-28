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
