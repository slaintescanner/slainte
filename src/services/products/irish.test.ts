import { test } from "node:test";
import assert from "node:assert/strict";
import { isIrishProduct } from "./irish";

test("Supernature is an Irish brand without matching unrelated names", () => {
  assert.equal(isIrishProduct({ brand: "Supernature" }), true);
  assert.equal(isIrishProduct({ brand: "Mella's" }), true);
  assert.equal(isIrishProduct({ brand: "Joe's Farm Crisps" }), true);
  assert.equal(isIrishProduct({ brand: "Nobó" }), true);
  assert.equal(isIrishProduct({ brand: "Nibbed Cacao" }), true);
  assert.equal(isIrishProduct({ brand: "Nibbed Snacks Ltd" }), false);
  assert.equal(isIrishProduct({ brand: "Joe's Farm" }), false);
  assert.equal(isIrishProduct({ brand: "Super Nature" }), true);
  assert.equal(isIrishProduct({ brand: "Supernature Other Company" }), false);
});

test("Thirst is Irish without matching unrelated thirst brands", () => {
  assert.equal(isIrishProduct({ brand: "Thirst" }), true);
  assert.equal(isIrishProduct({ brand: "Thirst Life" }), true);
  assert.equal(isIrishProduct({ brand: "Thirstea" }), false);
  assert.equal(isIrishProduct({ brand: "Thirst Other Company" }), false);
});

test("Shines tinned fish is recognised as an Irish brand", () => {
  for (const brand of ["Shines", "SHINES", "shines", " Shines ", "Shines Seafood", "Shine's Seafoods"]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
});

test("Goatsbridge trout is recognised as an Irish brand", () => {
  assert.equal(isIrishProduct({ brand: "Goatsbridge" }), true);
  assert.equal(isIrishProduct({ brand: "Goatsbridge Trout Farm" }), true);
});

test("unrelated Shine products and imported fish brands are not marked Irish", () => {
  for (const brand of ["Shine", "Sunshine", "Shines Other Company", "Fish4Ever", "John West", "Tesco", "SuperValu"]) {
    assert.equal(isIrishProduct({ brand }), false, brand);
  }
  assert.equal(isIrishProduct({}), false);
  assert.equal(isIrishProduct({ brand: null }), false);
});
test("Thanks Plants, Velvet Cloud and BiaSol are recognised as Irish brands", () => {
  for (const brand of ["Thanks Plants", "Thanks plants", "Velvet Cloud", "BiaSol", "Biasol"]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
  assert.equal(isIrishProduct({ brand: "Biasolo" }), false);
});

test("owner-confirmed Irish barcode shows the badge without a brand", () => {
  assert.equal(isIrishProduct({ brand: null, barcode: "0040835256937" }), true);
  assert.equal(isIrishProduct({ brand: null, barcode: "0040835256938" }), false);
});

test("The Sibly Co is Irish across its confirmed brand aliases", () => {
  for (const brand of ["The Sibly", "The Sibly Co", "The Sibly Co.", "The Sibly Food Co.", "Sibly Co", " THE SIBLY CO "]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
});

test("Irish retailers and unrelated Sibly brands do not inherit origin", () => {
  for (const brand of ["The Sibly Other Company", "Sibly Cosmetics", "Doorstep.ie", "Unknown.ie"]) {
    assert.equal(isIrishProduct({ brand }), false, brand);
  }
});

test("Bánór is recognised as Irish without matching unrelated names", () => {
  assert.equal(isIrishProduct({ brand: "Bánór" }), true);
  assert.equal(isIrishProduct({ brand: "Bánór Skincare" }), false);
  assert.equal(isIrishProduct({ brand: "Banor" }), false);
});

test("Emerald ice cream tubs are Irish but the US Emerald nut brand is not", () => {
  assert.equal(isIrishProduct({ brand: "Emerald", barcode: "0299001000065" }), true);
  assert.equal(isIrishProduct({ brand: "Emerald", barcode: "0299001000157" }), true);
  assert.equal(isIrishProduct({ brand: "Emerald Irish Ice Cream", barcode: "5391547820004" }), true);
  assert.equal(isIrishProduct({ brand: "Emerald", barcode: "0010300933649" }), false);
});

test("pack text stating Irish production or an Irish county address earns the badge", () => {
  for (const ingredientsText of ["Milk, sugar. Produced in Ireland.", "Oats. Product of Ireland", "Made by Small Co, Westport, Co. Mayo", "Packed in Ireland for X", "Bord Bia approved"]) {
    assert.equal(isIrishProduct({ brand: "Unknown Maker", ingredientsText }), true, ingredientsText);
  }
  assert.equal(isIrishProduct({ brand: "X", nutriments: { labels: ["en:bord-bia"] } }), true);
});

test("Irish flavour or style wording does not earn the badge", () => {
  for (const ingredientsText of ["Irish cream flavouring", "Traditional Irish recipe sausages", "Irish style stew", "Made in Northern Ireland", "Made with Irish milk", "Produced in the UK"]) {
    assert.equal(isIrishProduct({ brand: "Unknown Maker", ingredientsText }), false, ingredientsText);
  }
});

test("OAC Snacks (Cork) is recognised as Irish by exact brand", () => {
  assert.equal(isIrishProduct({ brand: "OAC" }), true);
  assert.equal(isIrishProduct({ brand: "OAC Snacks" }), true);
  assert.equal(isIrishProduct({ brand: "Goac Foods" }), false);
});

test("Nuvion is recognised as Irish across its confirmed brand aliases", () => {
  for (const brand of ["Nuvion", "Nuvion Nutrition", "NUVION NUTRITION", " Nuvion "]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
  for (const brand of ["Nuvion Other Company", "Nuviona", "Novion"]) {
    assert.equal(isIrishProduct({ brand }), false, brand);
  }
});

test("The Merry Mill is recognised as Irish by exact brand", () => {
  assert.equal(isIrishProduct({ brand: "The Merry Mill" }), true);
  assert.equal(isIrishProduct({ brand: "Merry Mill" }), true);
  assert.equal(isIrishProduct({ brand: "Merry Christmas" }), false);
});

test("Vit Hit and Killowen Farm are recognised as Irish by exact brand", () => {
  for (const brand of ["Vit Hit", "VitHit", "Killowen Farm", "Killowen"]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
  assert.equal(isIrishProduct({ brand: "Vit Hitters Co" }), false);
});

test("The Irish Craft Soda Company is Irish without matching other craft sodas", () => {
  for (const brand of ["The Irish Craft Soda Company", "Irish Craft Soda Company", "Irish Craft Soda Co.", "irish craft soda"]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
  assert.equal(isIrishProduct({ brand: "Craft Soda Company" }), false);
  assert.equal(isIrishProduct({ brand: "Irish Craft Soda Imports Ltd" }), false);
});

test("Builín Blasta and Janet's Country Fayre are Irish brands", () => {
  for (const brand of ["Builín Blasta", "Builin Blasta", "Janet's Country Fayre", "Janet’s Country Fayre", "Janet's just delicious", "Janet's Just Delicious"]) {
    assert.equal(isIrishProduct({ brand }), true, brand);
  }
  assert.equal(isIrishProduct({ brand: "Janet's" }), false);
  assert.equal(isIrishProduct({ brand: "Blasta" }), false);
});

test("Largo Foods is Irish, a Lidl range that shares the word is not", () => {
  assert.equal(isIrishProduct({ brand: "Largo" }), true);
  assert.equal(isIrishProduct({ brand: "Largo Foods" }), true);
  assert.equal(isIrishProduct({ brand: "Campo Largo" }), false);
});
