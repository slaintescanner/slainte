import { test } from "node:test";
import assert from "node:assert/strict";
import { findStagedMatch } from "./stagedMatch";

const staged = [
  { id: "1", brand: "OAC", productName: "Maple & Toasted Pecan Protein Ball" },
  { id: "2", brand: "OAC", productName: "Crunchy Peanut Protein Ball" },
  { id: "3", brand: "OAC", productName: "Cashew Cranberry Protein Ball" },
];

test("a pack front with brand and flavour links to the waiting product", () => {
  assert.equal(findStagedMatch({ brand: "OAC", productName: "Maple and Toasted Pecans Protein Balls 50g" }, staged)?.id, "1");
});

test("a different brand with the same flavour never matches", () => {
  assert.equal(findStagedMatch({ brand: "Nakd", productName: "Crunchy Peanut Ball" }, staged), null);
});

test("a front missing a flavour word does not match", () => {
  assert.equal(findStagedMatch({ brand: "OAC", productName: "Cashew Protein Ball" }, staged), null);
});
