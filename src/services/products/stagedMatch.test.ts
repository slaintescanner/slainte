import { test } from "node:test";
import assert from "node:assert/strict";
import { findStagedMatch, findPagedStagedMatch } from "./stagedMatch";
import { BANOR_LABELS } from "./banor-labels";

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

const banor = BANOR_LABELS.map((label) => ({ id: label.slug, brand: "Bánór", productName: label.packName }));
const reads = [
  { productName: "Body & Hair Oil", sizeText: "100 ml" },
  { productName: "Lip Balm with Lanolin", sizeText: "5 g" },
  { productName: "Body Scrub", sizeText: "180 ml" },
  { productName: "Body & Hair Oil", sizeText: "1L" },
  { productName: "Milk Lotion", sizeText: "250 ml" },
];
reads.forEach((read, index) => {
  test(`Bánór pack ${index + 1} matches its reviewed ingredient label using the separately read size`, () => {
    assert.equal(findStagedMatch({ brand: "BANOR", ...read }, banor)?.id, BANOR_LABELS[index]?.slug);
  });
});

test("Bánór oils cannot match when the pack size is unreadable or different", () => {
  assert.equal(findStagedMatch({ brand: "Bánór", productName: "Body & Hair Oil" }, banor), null);
  assert.equal(findStagedMatch({ brand: "Bánór", productName: "Body & Hair Oil", sizeText: "500ml" }, banor), null);
});

test("another maker cannot receive a Bánór ingredient label", () => {
  assert.equal(findStagedMatch({ brand: "Other", productName: "Milk Lotion", sizeText: "250ml" }, banor), null);
});

test("a reviewed cleaner after the first thousand labels still matches", async () => {
  const rows = Array.from({ length: 1100 }, (_, i) => ({ id: `${i}`, brand: "Other", productName: `Unrelated ${i}` }));
  rows.push({ id: "cleaner", brand: "Ecover", productName: "Toilet Cleaner Pine & Mint 750ml" });
  const match = await findPagedStagedMatch({ brand: "Ecover", productName: "Toilet Cleaner Pine and Mint", sizeText: "750 ml" }, async (offset, limit) => rows.slice(offset, offset + limit));
  assert.equal(match?.id, "cleaner");
});

test("ambiguous cleaner labels on different pages cannot attach to a barcode", async () => {
  const rows = [
    { id: "one", brand: "Ecover", productName: "Toilet Cleaner Pine Mint 750ml" },
    { id: "two", brand: "Ecover", productName: "Toilet Cleaner Pine Mint 750ml" },
  ];
  assert.equal(await findPagedStagedMatch({ brand: "Ecover", productName: "Toilet Cleaner Pine Mint 750ml" }, async (offset, limit) => rows.slice(offset, offset + limit), 1), null);
});

test("a failed catalogue page never turns a partial search into a match", async () => {
  assert.equal(await findPagedStagedMatch({ brand: "Ecover", productName: "Toilet Cleaner Pine Mint 750ml" }, async (offset) => offset === 0 ? [{ id: "one", brand: "Ecover", productName: "Toilet Cleaner Pine Mint 750ml" }] : null, 1), null);
});
