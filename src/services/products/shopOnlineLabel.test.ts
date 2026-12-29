import { test } from "node:test";
import assert from "node:assert/strict";
import { onlineLabelBrand, onlineLabelFresh, onlineLabelKey, onlineLabelNames, onlineProductKey } from "./shopOnlineLabel";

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

for (const [asked, found, brand] of [
  ["Nivea Sun Protect Moisture Lotion SPF 30", "Nivea Sun Protect Moisture Lotion SPF 50", "Nivea"],
  ["Medicube Zero Pore Pad 1.0", "Medicube Zero Pore Pad 2.0", "Medicube"],
  ["Vitamin D 1000 IU", "Vitamin D 4000 IU", "Vitamin"],
]) {
  test(`different numeric variants cannot share a label: ${asked}`, () => {
    assert.notEqual(onlineLabelKey(asked!, brand!), onlineLabelKey(found!, brand!));
    assert.equal(onlineLabelNames({ name: asked!, brand: brand! }, { name: found!, brand: brand! }), false);
  });
}

test("pack quantities do not prevent the same numbered product matching", () => {
  assert.equal(onlineLabelNames(
    { name: "Medicube Zero Pore Pad 2.0 70 Pads", brand: "Medicube" },
    { name: "Medicube Zero Pore Pad 2.0 100 Pads", brand: "Medicube" },
  ), true);
});

test("a missing version cannot silently match a numbered product", () => {
  assert.equal(onlineLabelNames(
    { name: "Medicube Zero Pore Pad 2.0", brand: "Medicube" },
    { name: "Medicube Zero Pore Pad", brand: "Medicube" },
  ), false);
});

test("old number-blind cache entries are not reused", () => {
  assert.notEqual(onlineLabelKey("Nutella Hazelnut Chocolate Spread", ""), "chocolate hazelnut nutella spread");
});

test("the maker's longer name is accepted for a shop's shorter one", () => {
  assert.equal(onlineLabelNames(
    { name: "La Roche-Posay Effaclar Duo+M 40ml", brand: "La Roche-Posay" },
    { name: "Effaclar Duo+M: Anti-Blemish Corrective Gel Moisturiser", brand: "La Roche-Posay" },
  ), true);
  assert.equal(onlineLabelNames(
    { name: "La Roche-Posay Effaclar Duo+M 40ml", brand: "La Roche-Posay" },
    { name: "Effaclar Purifying Foaming Gel", brand: "La Roche-Posay" },
  ), false);
});

test("a count of packs or tablets placed differently is not a different product", () => {
  assert.equal(onlineLabelNames(
    { name: "Pulsin Peanut Choc Chip Protein Bar 50g", brand: "Pulsin" },
    { name: "Vegan Peanut Choc Protein Bar (50g) – Pack of 18", brand: "Pulsin" },
  ), true);
  assert.equal(onlineLabelNames(
    { name: "Boots Vitamin C 1000mg Chewable Orange 60 Tablets", brand: "Boots" },
    { name: "Boots Vitamin C 1000 mg 60 Orange Flavour Chewable Tablets", brand: "Boots" },
  ), true);
  assert.equal(onlineLabelNames(
    { name: "Boots Vitamin C 500mg Chewable Orange 60 Tablets", brand: "Boots" },
    { name: "Boots Vitamin C 1000 mg 60 Orange Flavour Chewable Tablets", brand: "Boots" },
  ), false);
});

test("a seller named beside the brand does not hide the brand", () => {
  assert.equal(onlineLabelNames({ name: "Bramwells Tomato Ketchup 550g", brand: "Bramwells" }, { name: "Tomato Ketchup Original", brand: "Aldi, Bramwells" }), true);
  assert.equal(onlineLabelNames({ name: "Bramwells Tomato Ketchup 550g", brand: "Bramwells" }, { name: "Tomato Ketchup", brand: "Tesco, Stockwell" }), false);
});

test("a miss is asked about again after a day, a found label is kept for months", () => {
  const now = Date.parse("2026-12-29T12:00:00Z");
  const ago = (hours: number) => new Date(now - hours * 3_600_000).toISOString();
  assert.equal(onlineLabelFresh(false, ago(23), now), true);
  assert.equal(onlineLabelFresh(false, ago(25), now), false);
  assert.equal(onlineLabelFresh(true, ago(24 * 30), now), true);
  assert.equal(onlineLabelFresh(true, ago(24 * 181), now), false);
});

test("a product found online is held under one label key however the shop words it", () => {
  const key = onlineProductKey("Medicube Zero Pore Pad 2.0 70 Pads", "Medicube");
  assert.match(key!, /^label-[a-z0-9-]{3,80}$/);
  assert.match(key!, /^label-web-/);
  assert.equal(key, onlineProductKey("Zero Pore Pad 2.0 Medicube", ""));
  // Another version is another product.
  assert.notEqual(key, onlineProductKey("Medicube Zero Pore Pad 3.0", "Medicube"));
  assert.equal(onlineProductKey("Yogurt", ""), null);
  const long = onlineProductKey("L'Oreal Paris Setting Spray XL, Infallible Setting Mist, up to 36hr Wear, Lightweight Makeup Fixing Spray for Long Lasting Hold 150ml", "L'Oreal Paris");
  assert.match(long!, /^label-[a-z0-9-]{3,80}$/);
});

test("a page with no brand takes only a found brand that its own name states", () => {
  assert.equal(onlineLabelBrand({ name: "Beauty of Joseon Glow Deep Serum 30ml", brand: "" }, "Beauty of Joseon"), "Beauty of Joseon");
  assert.equal(onlineLabelBrand({ name: "Bramwells Tomato Ketchup 550g", brand: "" }, "Aldi, Bramwells"), "Bramwells");
  assert.equal(onlineLabelBrand({ name: "Nutella Hazelnut Spread", brand: "" }, "Nutella®"), "Nutella");
  assert.equal(onlineLabelBrand({ name: "Tomato Ketchup 550g", brand: "" }, "Heinz"), null);
  assert.equal(onlineLabelBrand({ name: "Tomato Ketchup 550g", brand: "Bramwells" }, "Heinz"), "Bramwells");
});
