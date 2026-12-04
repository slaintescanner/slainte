import { describe, expect, it } from "bun:test";
import { irishChocolateScore } from "./irishChocolateTiers";

describe("O'Donnells Salt & Vinegar crisps", () => {
  it("is lifted from the 49 snack cap to 50 Good", () => {
    expect(irishChocolateScore("5011096005898", 49)).toBe(50);
  });
});
