import { test } from "node:test";
import assert from "node:assert/strict";

import { sameShopPage, shopPageKey } from "./shopPage";

test("a product page in each shop gives that shop's own product number", () => {
  assert.deepEqual(shopPageKey("https://www.tesco.ie/shop/en-IE/products/303350415?srsltid=abc"), { shop: "tesco", key: "303350415" });
  assert.deepEqual(
    shopPageKey("https://www.dunnesstoresgrocery.com/sm/pickup/rsid/400/product/country-style-traditional-irish-pork-skinless-sausages-454g-100665297"),
    { shop: "dunnes", key: "100665297" },
  );
  assert.deepEqual(shopPageKey("https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1469557000"), { shop: "supervalu", key: "1469557000" });
  assert.deepEqual(shopPageKey("https://www.boots.ie/centrum-men-50-30-tablets-10160053"), { shop: "boots", key: "10160053" });
  assert.deepEqual(shopPageKey("https://www.amazon.ie/Mamia-Fragranced-Wipes-60-Pack/dp/B0C7LGZZ5M?th=1"), { shop: "amazon", key: "B0C7LGZZ5M" });
});

test("home pages, category pages and other sites are not product pages", () => {
  for (const url of [
    "https://www.tesco.ie/groceries/en-IE/",
    "https://shop.supervalu.ie/sm/delivery/rsid/5550/categories/dairy-id-1",
    "https://www.boots.ie/",
    "https://www.aldi.ie/product/irish-butter-000000000000123456",
    "https://example.com/product/thing-id-123456789",
    "not a url",
  ]) {
    assert.equal(shopPageKey(url), null, url);
  }
});

test("the same product is matched across a shop's different address forms, never across shops or numbers", () => {
  const page = shopPageKey("https://shop.supervalu.ie/product/frontier-foods-organic-light-coconut-milk-400-ml-id-1469557000");
  assert.ok(page);
  assert.equal(sameShopPage(page, "https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1469557000"), true);
  assert.equal(sameShopPage(page, "https://shop.supervalu.ie/product/other-id-14695570001"), false);
  assert.equal(sameShopPage(page, "https://www.dunnesstoresgrocery.com/product/x-id-1469557000"), false);
  assert.equal(sameShopPage(page, null), false);
});
