import { describe, expect, it } from "bun:test";

import { labelSubmission } from "./labelSubmission";

describe("labelSubmission", () => {
  it("saves only the figures the photo showed", () => {
    const out = labelSubmission("5060486266357", {
      productName: "Oat Bar",
      brand: "Acme",
      ingredientsText: "Oats (60%), honey",
      per100g: { energyKcal: 410, sugars: 18, saturatedFat: null, salt: 0, fibre: undefined, protein: Number.NaN },
    });
    expect(out.nutriments).toEqual({ energyKcal100g: 410, sugars100g: 18, salt100g: 0 });
    expect(out.name).toBe("Oat Bar");
    expect(out.brand).toBe("Acme");
    expect(out.source).toBe("label_photo");
  });

  it("never invents a name or an ingredient list", () => {
    const out = labelSubmission("5060486266357", { per100g: { sugars: 2 } });
    expect(out.name).toBe("This product");
    expect(out.ingredientsText).toBeUndefined();
    expect(out.brand).toBeUndefined();
  });
});
