import { describe, test as it } from "node:test";
import { strict as assert } from "node:assert";
import { assessAdditives, sweetenerCountOf } from "./additives";

describe("sweetener count for the watch out for callout", () => {
  it("counts the two intense sweeteners in the GetPRO pouch", () => {
    const assessed = assessAdditives(["en:e950", "en:e955", "en:e440", "en:e296"]);
    assert.equal(sweetenerCountOf(assessed), 2);
  });

  it("does not call a polyol sweetener an artificial sweetener", () => {
    const assessed = assessAdditives(["en:e420"]);
    assert.equal(sweetenerCountOf(assessed), 0);
  });

  it("counts stevia variants as one sweetener", () => {
    const assessed = assessAdditives(["en:e960a"]);
    assert.equal(sweetenerCountOf(assessed), 1);
  });

  it("counts nothing when no additive is assessed", () => {
    assert.equal(sweetenerCountOf([]), 0);
  });
});
