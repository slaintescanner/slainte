import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { meetsConstraint } from "./tools/find-alternatives";

const p = (ingredientsText: string, brand = "Generic") =>
  ({ barcode: "5000000000000", name: "Milk chocolate", brand, ingredientsText, additives: [], nutriments: {} }) as never;

describe("find_alternatives constraints", () => {
  it("rejects a swap whose label lists palm oil", () => {
    assert.equal(meetsConstraint(p("Sugar, cocoa butter, palm oil, milk powder"), "palm_oil_free"), false);
  });
  it("accepts a swap whose label has no palm", () => {
    assert.equal(meetsConstraint(p("Sugar, cocoa butter, cocoa mass, milk powder"), "palm_oil_free"), true);
  });
  it("never passes palm oil free without a label", () => {
    assert.equal(meetsConstraint(p(""), "palm_oil_free"), false);
  });
  it("does not treat an unknown brand as Irish made", () => {
    assert.equal(meetsConstraint(p("Sugar, cocoa"), "irish_made"), false);
  });
});
