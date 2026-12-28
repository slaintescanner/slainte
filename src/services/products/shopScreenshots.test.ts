import { test } from "node:test";
import assert from "node:assert/strict";
import { screenshotGapMessage, screenshotLabel, screenshotsNamePage } from "./shopScreenshots";

test("screenshots pass on only the figures they printed", () => {
  const read = screenshotLabel({
    productName: "Oat Bar",
    ingredientsText: " Oats (60%), honey, sea salt ",
    per100g: { energyKcal: 410, fat: 9, saturatedFat: null, sugars: 18, salt: 0.3 },
  });
  assert.equal(read.ingredients, "Oats (60%), honey, sea salt");
  assert.deepEqual(read.nutriments, { "energy-kcal_100g": 410, fat_100g: 9, sugars_100g: 18, salt_100g: 0.3 });
  assert.match(screenshotGapMessage(read), /saturates/);
});

test("an unscored screenshot read says which part of the label is missing", () => {
  assert.match(screenshotGapMessage(screenshotLabel({ ingredientsText: "Oats, honey" })), /nutrition table/);
  assert.match(screenshotGapMessage(screenshotLabel({ per100g: { energyKcal: 100 } })), /ingredients list/);
});

test("screenshots count only when they name the product the page names", () => {
  const page = { name: "Glenisk Organic Peach Kefir 400g", brand: "Glenisk" };
  assert.equal(screenshotsNamePage(page, { name: "Glenisk Organic Peach Kefir 400g" }), true);
  assert.equal(screenshotsNamePage(page, { name: "Peach Kefir", brand: "Glenisk" }), false);
  assert.equal(screenshotsNamePage(page, { name: "Organic Kefir Peach (400 g)", brand: "GLENISK" }), true);
  // Another flavour, another product and a bare food word are all refused.
  assert.equal(screenshotsNamePage(page, { name: "Glenisk Organic Strawberry Kefir 400g" }), false);
  assert.equal(screenshotsNamePage(page, { name: "Boots Cleansing Wipes", brand: "Boots" }), false);
  assert.equal(screenshotsNamePage(page, { name: "Kefir" }), false);
});

for (const [page, shots] of [
  ["Heinz Baked Beans No Added Sugar 415g", "Heinz Baked Beans 415g"],
  ["Coca-Cola Zero Sugar 2L", "Coca-Cola 2L"],
  ["Avonmore Low Fat Milk 2L", "Avonmore Milk"],
  ["Cadbury Dairy Milk Chocolate Bar 180g", "Cadbury Dairy Milk Fruit & Nut Chocolate Bar 180g"],
  ["Glenisk Organic Greek Style Peach Yogurt 450g", "Glenisk Organic Greek Style Strawberry Yogurt 450g"],
  ["Tesco Finest Chicken Tikka Masala With Pilau Rice 450g", "Tesco Finest Chicken Korma With Pilau Rice 450g"],
] as const) {
  test(`screenshots refuse another variant of ${page}`, () => {
    assert.equal(screenshotsNamePage({ name: page }, { name: shots }), false);
    assert.equal(screenshotsNamePage({ name: shots }, { name: page }), false);
  });
}
