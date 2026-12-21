import { test } from "node:test";
import assert from "node:assert/strict";
import { nameWords, packSize, pickNamed, sameNamedProduct } from "./shopNameMatch";

test("a page and a product with the same name match, whatever the pack size says", () => {
  assert.equal(
    sameNamedProduct(
      { name: "SuperValu Basmati Rice (1 kg)" },
      { name: "Basmati rice", brand: "SuperValu" },
    ),
    true,
  );
  assert.equal(
    sameNamedProduct(
      { name: "Barry's Tea Gold Blend 160 Bags (500 g)" },
      { name: "Barry’s Tea Gold Blend", brand: "Barry's Tea" },
    ),
    true,
  );
  assert.equal(
    sameNamedProduct(
      { name: "Siúcra Granulated Sugar (1 kg)" },
      { name: "Granulated Sugar", brand: "Siucra" },
    ),
    true,
  );
});

test("a flavour or variant on one side only is a different product", () => {
  assert.equal(
    sameNamedProduct(
      { name: "Killowen Strawberry Yogurt 450g" },
      { name: "Raspberry Yogurt", brand: "Killowen" },
    ),
    false,
  );
  assert.equal(
    sameNamedProduct(
      { name: "Heinz Tomato Ketchup 460g" },
      { name: "Tomato Ketchup 50% Less Sugar", brand: "Heinz" },
    ),
    false,
  );
  assert.equal(
    sameNamedProduct(
      { name: "Heinz Tomato Ketchup Squeezy (342 g)" },
      { name: "Tomato Ketchup", brand: "Heinz" },
    ),
    false,
  );
});

test("another brand's product of the same name never matches", () => {
  assert.equal(
    sameNamedProduct(
      { name: "SuperValu Fresh Milk (3 L)" },
      { name: "Fresh Milk", brand: "Tesco" },
    ),
    false,
  );
  assert.equal(
    sameNamedProduct({ name: "Fresh Milk 2 L" }, { name: "Fresh Milk", brand: "Avonmore" }),
    false,
  );
});

test("a record with no brand could be anyone's product", () => {
  assert.equal(
    sameNamedProduct(
      { name: "Spelt & Honey Bread (1 Piece)" },
      { name: "Honey & Spelt Bread", brand: "" },
    ),
    false,
  );
  assert.equal(
    sameNamedProduct({ name: "Spelt & Honey Bread (1 Piece)" }, { name: "Honey & Spelt Bread" }),
    false,
  );
});

test("one word names a kind of food, not a product", () => {
  assert.equal(
    sameNamedProduct(
      { name: "Milk (1 L)", brand: "Avonmore" },
      { name: "Milk", brand: "Avonmore" },
    ),
    false,
  );
});

test("pack sizes and filler words are not part of a name", () => {
  assert.deepEqual(
    [...nameWords("SuperValu Still Water 6 Pack (2 L)")],
    ["supervalu", "still", "water"],
  );
  assert.equal(packSize("Heinz Tomato Ketchup (570 ml)"), 570);
  assert.equal(packSize("Fresh Milk 1.5 L"), 1500);
  assert.equal(packSize("Brown Bread"), null);
});

test("several products of one name need the same score, or the page's size or a local barcode, to pick one", () => {
  const a = { name: "Tomato Ketchup 460g", score: 40, barcode: "5000157140241" };
  const b = { name: "Tomato Ketchup 910g", score: 40, barcode: "8715700124575" };
  const c = { name: "Tomato Ketchup", score: 31, barcode: "0013000006057" };
  assert.equal(pickNamed("Heinz Tomato Ketchup", [a, b]), a);
  assert.equal(pickNamed("Heinz Tomato Ketchup (910 g)", [a, b, c]), b);
  assert.equal(pickNamed("Heinz Tomato Ketchup (570 ml)", [a, c]), a);
  assert.equal(
    pickNamed("Heinz Tomato Ketchup", [c, { ...c, score: 35, barcode: "0013000052528" }]),
    null,
  );
  assert.equal(pickNamed("Heinz Tomato Ketchup", []), null);
});

test("shop shelf wording does not stop a match", () => {
  assert.equal(
    sameNamedProduct(
      { name: "DORITOS CHILLI HEATWAVE TORTILLA CHIPS SHARING BAG CRISPS" },
      { name: "Chilli Heatwave Tortilla Chips", brand: "Doritos" },
    ),
    true,
  );
  assert.equal(
    sameNamedProduct(
      { name: "PRINGLES SOUR CREAM & ONION SHARING CRISPS" },
      { name: "Pringles sour cream & onion", brand: "Pringles" },
    ),
    true,
  );
});

test("a different flavour still never matches", () => {
  assert.equal(
    sameNamedProduct(
      { name: "DORITOS COOL ORIGINAL TORTILLA CHIPS SHARING BAG CRISPS" },
      { name: "Chilli Heatwave Tortilla Chips", brand: "Doritos" },
    ),
    false,
  );
});
