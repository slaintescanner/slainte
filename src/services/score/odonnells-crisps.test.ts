import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { irishChocolateScore } from "./irishChocolateTiers";

describe("O'Donnells Salt & Vinegar crisps", () => {
  it("is lifted from the 49 snack cap to 50 Good", () => {
    assert.equal(irishChocolateScore("5011096005898", 49), 50);
  });
});
