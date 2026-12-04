import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { isIrishProduct } from "./irish";

describe("Irish chocolate brands", () => {
  it("badges the reviewed Irish chocolate makers", () => {
    for (const brand of ["Lily O’Brien’s", "Bean and Goose", "nobo", "hazel mountain chocolate", "Lir", "Carol Kinsella Chocolates", "Cleeve's Irish Confectionary"]) {
      assert.ok(isIrishProduct({ brand }), brand);
    }
  });
  it("does not badge look-alike brands", () => {
    assert.equal(isIrishProduct({ brand: "Lirene" }), false);
  });
});
