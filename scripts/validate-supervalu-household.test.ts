import { test } from "node:test";
import assert from "node:assert/strict";
import { validateHouseholdLabel } from "./validate-supervalu-household";
const label = { name: "Ecover Toilet Cleaner Pine & Mint Liquid (750 ml)", ingredients: "<5%: Non-Ionic Surfactants, Perfume (Eucalyptus Globulus Oil, Limonene, Pinene, Terpineol, Terpinolene)" };

test("reviewed household cleaner uses declared ingredients without a barcode or food panel", () => {
  const result = validateHouseholdLabel("retailer-id", label);
  assert.equal(result.reason, null);
  assert.equal(result.product.barcode, "");
  assert.equal(result.score?.unratedCount, 0);
  assert.equal(result.score?.score, 84);
});
test("explicit origin and identifier sections never become cleaner ingredients", () => {
  const result = validateHouseholdLabel("retailer-id", { ...label, ingredients: label.ingredients + " UFI: public-pack-id Country of Origin Ireland Unilever Ireland" });
  assert.equal(result.reason, null);
  assert.equal(result.product.ingredientsText, label.ingredients);
  assert.equal(result.score?.score, 84);
});
test("accessories cannot pass just because a retailer lists cleaning ingredients", () => {
  assert.equal(validateHouseholdLabel("retailer-id", { ...label, name: "Flash Mop Starter Kit" }).reason, "accessory or material, not liquid/powder cleaner");
});
test("a perfume-only disclosure is insufficient for a cleaner score", () => {
  assert.equal(validateHouseholdLabel("retailer-id", { ...label, ingredients: "Perfumes" }).reason, "insufficient ingredient disclosure");
});
test("unresolved chemical names and address contamination remain excluded", () => {
  assert.equal(validateHouseholdLabel("retailer-id", { ...label, ingredients: "Non-Ionic Surfactants, Perfume, Soap, Unidentified substance" }).reason, "unresolved or damaged ingredient names");
  assert.equal(validateHouseholdLabel("retailer-id", { ...label, ingredients: label.ingredients + ", National Digital Park, Citywest, Dublin 24" }).reason, "contaminated retailer text");
});
test("failed pages and missing disclosures cannot enter the reviewed catalogue", () => {
  assert.equal(validateHouseholdLabel("retailer-id", { ...label, error: "page failed" }).reason, "failed page");
  assert.equal(validateHouseholdLabel("retailer-id", { name: label.name }).reason, "no ingredient disclosure");
});
