import { test } from "node:test";
import assert from "node:assert/strict";
import { shortProductName } from "./displayName";

test("a long brand keeps the flavour in the heading", () => {
  assert.equal(
    shortProductName({ brand: "The Happy Pear", name: "Peanut & Cranberry Energy Balls" }),
    "The Happy Pear Peanut & Cranberry",
  );
});

test("headings never end on a dangling ampersand", () => {
  assert.ok(!shortProductName({ brand: "Aldi", name: "Salt & Vinegar & Cheese & Onion Crisps" }).endsWith("&"));
});
