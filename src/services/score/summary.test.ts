import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { palmOilHighlight, scoreHighlights } from "./summary";

function product(ingredientsText?: string): Product {
  return {
    id: "test",
    barcode: "5000000000000",
    name: "Test chocolate",
    ingredientsText,
    additives: [],
    nutriments: {},
    organic: false,
    source: "test",
  };
}

describe("palm oil score highlights", () => {
  it("flags palm fat as Contains palm oil", () => {
    assert.deepEqual(palmOilHighlight(product("Sugar, cocoa butter, palm fat, lecithin")), {
      label: "Contains palm oil",
      concern: "warning",
    });
  });

  it("recognises palm inside a vegetable oil blend", () => {
    assert.equal(
      palmOilHighlight(product("Cocoa, vegetable oils (palm, rapeseed), lecithin"))?.label,
      "Contains palm oil",
    );
  });

  it("awards Palm oil free when the ingredient list has no palm", () => {
    assert.deepEqual(palmOilHighlight(product("Sugar, cocoa butter, rice powder, shea oil")), {
      label: "Palm oil free",
      concern: "good",
    });
  });

  it("does not mistake a no palm oil claim for an ingredient", () => {
    assert.equal(palmOilHighlight(product("Cocoa, shea oil. No palm oil"))?.label, "Palm oil free");
  });

  it("shows no Palm oil free badge on foods that never use palm oil", () => {
    const yogurt = { ...product("Sheep's milk, live cultures"), name: "Natural Sheep's Milk Yogurt", category: "dairy" };
    assert.equal(palmOilHighlight(yogurt), null);
  });

  it("still shows Palm oil free on any food whose pack claims it", () => {
    const yogurt = { ...product("Milk, cultures"), name: "Yogurt", nutriments: { labels: ["en:palm-oil-free"] } };
    assert.equal(palmOilHighlight(yogurt)?.label, "Palm oil free");
  });

  it("still warns about palm oil on any food", () => {
    const soup = { ...product("Water, palm oil, salt"), name: "Soup" };
    assert.equal(palmOilHighlight(soup)?.label, "Contains palm oil");
  });

  it("shows no palm oil badge when the ingredient list is missing", () => {
    assert.equal(palmOilHighlight(product()), null);
    assert.equal(palmOilHighlight(product("   ")), null);
  });

  it("puts palm oil status before the existing nutrition highlights", () => {
    const panel = {
      negatives: [],
      positives: [
        { key: "salt", label: "Salt", icon: "salt" as const, value: "0.1 g", verdict: "Low in salt", concern: "none" as const },
      ],
    };
    assert.deepEqual(scoreHighlights(panel, product("Sugar, palm oil, cocoa")).map((item) => item.label), [
      "Contains palm oil",
      "Low in salt",
    ]);
  });
});
