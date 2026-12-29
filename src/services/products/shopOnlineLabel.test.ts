import { test } from "node:test";
import assert from "node:assert/strict";
import { onlineLabelKey, onlineLabelNames } from "./shopOnlineLabel";

test("one kept entry per product, whatever the word order or pack size", () => {
  assert.equal(onlineLabelKey("Medicube Zero Pore Pad 2.0 70 Pads", "Medicube"), onlineLabelKey("Zero Pore Pad 2.0 Medicube", ""));
});

test("a name too short to be a product is not looked up", () => {
  assert.equal(onlineLabelKey("Yogurt", ""), null);
});

test("the maker's shorter name is accepted for a shop's longer one", () => {
  assert.equal(
    onlineLabelNames(
      { name: "Medicube Zero Pore Pad 2.0 Dual Textured Facial Toner Pads", brand: "Medicube" },
      { name: "Zero Pore Pad 2.0", brand: "Medicube" },
    ),
    true,
  );
  assert.equal(onlineLabelNames({ name: "Nutella Hazelnut Chocolate Spread", brand: "" }, { name: "Nutella® Classic", brand: "Nutella®" }), true);
});

test("a label found for another product of the same brand is refused", () => {
  assert.equal(
    onlineLabelNames({ name: "Medicube Zero Pore Pad 2.0", brand: "Medicube" }, { name: "Collagen Night Wrapping Mask", brand: "Medicube" }),
    false,
  );
});

test("a label found for another brand is refused", () => {
  assert.equal(onlineLabelNames({ name: "Nutella Hazelnut Chocolate Spread", brand: "Nutella" }, { name: "Hazelnut Chocolate Spread", brand: "Tesco" }), false);
});
