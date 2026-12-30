import { test } from "node:test";
import assert from "node:assert/strict";

import { reviewedShopPageBarcode, sameShopPage, shopPageKey, isOpenWebPage } from "./shopPage";

test("a product page in each shop gives that shop's own product number", () => {
  assert.deepEqual(shopPageKey("https://www.tesco.ie/shop/en-IE/products/303350415?srsltid=abc"), {
    shop: "tesco",
    key: "303350415",
  });
  assert.deepEqual(
    shopPageKey(
      "https://www.dunnesstoresgrocery.com/sm/pickup/rsid/400/product/country-style-traditional-irish-pork-skinless-sausages-454g-100665297",
    ),
    { shop: "dunnes", key: "100665297" },
  );
  assert.deepEqual(
    shopPageKey("https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1469557000"),
    { shop: "supervalu", key: "1469557000" },
  );
  assert.deepEqual(shopPageKey("https://www.boots.ie/centrum-men-50-30-tablets-10160053"), {
    shop: "boots",
    key: "10160053",
  });
  assert.deepEqual(
    shopPageKey("https://www.amazon.ie/Mamia-Fragranced-Wipes-60-Pack/dp/B0C7LGZZ5M?th=1"),
    { shop: "amazon", key: "B0C7LGZZ5M" },
  );
});

test("home pages, category pages and other sites are not product pages", () => {
  for (const url of [
    "https://www.tesco.ie/groceries/en-IE/",
    "https://shop.supervalu.ie/sm/delivery/rsid/5550/categories/dairy-id-1",
    "https://www.boots.ie/",
    "https://www.aldi.ie/products/fresh-food/k/1588161416978050",
    "https://example.com/product/thing-id-123456789",
    "not a url",
  ]) {
    assert.equal(shopPageKey(url), null, url);
  }
});

test("the same product is matched across a shop's different address forms, never across shops or numbers", () => {
  const page = shopPageKey(
    "https://shop.supervalu.ie/product/frontier-foods-organic-light-coconut-milk-400-ml-id-1469557000",
  );
  assert.ok(page);
  assert.equal(
    sameShopPage(page, "https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1469557000"),
    true,
  );
  assert.equal(sameShopPage(page, "https://shop.supervalu.ie/product/other-id-14695570001"), false);
  assert.equal(
    sameShopPage(page, "https://www.dunnesstoresgrocery.com/product/x-id-1469557000"),
    false,
  );
  assert.equal(sameShopPage(page, null), false);
});

test("the owner's Aldi and Dunnes pages give their product numbers and reviewed products", () => {
  const aldi = shopPageKey(
    "https://www.aldi.ie/product/brooklea-apricot-flavour-thick-creamy-yogurt-000000000625295001",
  );
  assert.deepEqual(aldi, { shop: "aldi", key: "625295001" });
  assert.equal(reviewedShopPageBarcode(aldi!), "4088600291857");
  const dunnes = shopPageKey(
    "https://www.dunnesstoresgrocery.com/sm/delivery/rsid/400/product/killowen-farm-strawberry-live-cultured-yogurt-135g-id-100694624?srsltid=abc",
  );
  assert.deepEqual(dunnes, { shop: "dunnes", key: "100694624" });
  assert.equal(reviewedShopPageBarcode(dunnes!), "5099111002909");
  assert.equal(reviewedShopPageBarcode({ shop: "tesco", key: "625295001" }), null);
});

test("every shop opens on one of its own product pages", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../../../expo/lib/shops.ts", import.meta.url), "utf8");
  const shops = [...source.matchAll(/id: "(\w+)",[\s\S]*?start:\s*"([^"]+)"/g)];
  assert.equal(shops.length, 6);
  for (const [, id, start] of shops) assert.equal(shopPageKey(start!)?.shop, id);
});

test("Browse Web scores public product pages only, and never treats a shop as an unknown site", () => {
  assert.equal(isOpenWebPage("https://www.hollandandbarrett.ie/shop/product/oat-bar-60001"), true);
  for (const bad of [
    "http://example.ie/product",
    "https://localhost/product",
    "https://192.168.0.1/admin",
    "https://[::1]/",
    "https://user:pass@example.ie/",
    "https://example.ie:8443/",
    "https://router.local/",
    "https://www.tesco.ie/shop/en-IE/products/309497480",
    "not a page",
  ]) assert.equal(isOpenWebPage(bad), false, bad);
});

test("a page elsewhere that is not a product is never scored, and photos from it are never read", async () => {
  const { scoreShopPage } = await import("./shopPageScore.server");
  const url = "https://www.example-shop.ie/oat-bar";
  assert.equal((await scoreShopPage({ url, name: "Oat bar", text: "Ingredients: oats. per 100 g" }, "IE")).status, "not_product");
  assert.equal((await scoreShopPage({ url }, "IE")).status, "not_product");
  assert.equal((await scoreShopPage({ url, name: "Oat bar", product: true, images: [{ url: "https://10.0.0.1/a.jpg" }] }, "IE")).status, "not_product");
});
