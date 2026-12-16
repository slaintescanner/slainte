import { test } from "node:test";
import assert from "node:assert/strict";
import { shortProductName } from "./displayName";

test("headings name the product, never the company", () => {
  assert.equal(
    shortProductName({ brand: "The Happy Pear", name: "Peanut & Cranberry Energy Balls" }),
    "Peanut & Cranberry Energy Balls",
  );
  assert.equal(
    shortProductName({ brand: "All About Kombucha", name: "All About Kombucha Organic Blueberry + Mint 330ml" }),
    "Organic Blueberry + Mint",
  );
});

test("a name that is only the brand still shows something", () => {
  assert.equal(shortProductName({ brand: "Baileys", name: "Baileys" }), "Baileys");
});

test("the verified Frontier heading keeps coconut milk intact", () => {
  assert.equal(
    shortProductName({ barcode: "5391524930245", brand: "Frontier Foods", name: "Organic Light Coconut Milk" }),
    "Organic Light Coconut Milk",
  );
});

test("headings never end on a dangling ampersand", () => {
  assert.ok(!shortProductName({ brand: "Aldi", name: "Salt & Vinegar & Cheese & Onion Crisps" }).endsWith("&"));
});

test("Emerald ice cream headings use the full flavour without the brand", () => {
  const flavours: Array<[string, string]> = [
    ["0299001000065", "Vanilla Bean Ice Cream"],
    ["0299001000072", "Atlantic Sea Salt Ice Cream"],
    ["0299001000089", "Brown Butter Ice Cream"],
    ["0299001000096", "Honeycomb & Vanilla Ice Cream"],
    ["0299001000102", "Chocolate Salted Caramel Ice Cream"],
    ["0299001000119", "Salted Caramel Ice Cream"],
    ["0299001000157", "Irish Coffee Ice Cream"],
  ];

  for (const [barcode, title] of flavours) {
    assert.equal(shortProductName({ barcode, brand: "Emerald", name: `Emerald ${title}` }), title);
  }
});

test("video comparison products keep their real names", () => {
  assert.equal(shortProductName({ barcode: "7622201726065", brand: "Cadbury", name: "Milk Tray" }), "Milk Tray");
  assert.equal(shortProductName({ barcode: "5054267015890", brand: "Lucozade", name: "Sport Orange" }), "Sport Orange");
  assert.equal(shortProductName({ barcode: "5034033001166", brand: "Vit Hit", name: "Detox Mandarin & Orange" }), "Detox Mandarin & Orange");
  assert.equal(shortProductName({ brand: "Killowen Farm", name: "Strawberry Live Cultured Yogurt" }), "Strawberry Live Cultured Yogurt");
});
