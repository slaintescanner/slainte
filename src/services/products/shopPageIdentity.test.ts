import { test } from "node:test";
import assert from "node:assert/strict";
import { shopIdentityName, shopIdentityUrl } from "./shopPageIdentity";

test("shop identity only fetches recognised HTTPS product pages", () => {
  assert.equal(shopIdentityUrl("https://www.tesco.ie/shop/en-IE/products/123456?foo=bar"), "https://www.tesco.ie/shop/en-IE/products/123456");
  for (const url of ["https://localhost/products/123456", "https://www.tesco.ie.evil.test/shop/en-IE/products/123456", "https://user@www.tesco.ie/shop/en-IE/products/123456", "http://www.tesco.ie/shop/en-IE/products/123456", "https://www.tesco.ie:8443/shop/en-IE/products/123456", "https://www.tesco.ie/search"]) assert.equal(shopIdentityUrl(url), null);
});

test("shop identity takes the actual Product name rather than caller text", () => {
  assert.equal(shopIdentityName('<script type="application/ld+json">{"@graph":[{"@type":"Product","name":"Glenisk Organic Peach Kefir 400g"}]}</script><h1>Shop</h1>'), "Glenisk Organic Peach Kefir 400g");
  assert.equal(shopIdentityName("<h1>Heinz <span>Baked Beans</span> &amp; Sauce</h1>"), "Heinz Baked Beans & Sauce");
  assert.equal(shopIdentityName("<h1>Peach Kefir</h1><h1>Strawberry Kefir</h1>"), null);
  assert.equal(shopIdentityName("<title>SuperValu</title>"), null);
});