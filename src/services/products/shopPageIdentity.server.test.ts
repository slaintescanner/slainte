import { test } from "node:test";
import assert from "node:assert/strict";
import { confirmedShopPageName } from "./shopPageIdentity.server";

test("confirmation reads the retailer name and refuses failed or oversized pages", async () => {
  const original = globalThis.fetch;
  const url = "https://www.tesco.ie/shop/en-IE/products/123456";
  let calls = 0;
  try {
    globalThis.fetch = async (_url, options) => {
      calls += 1;
      assert.equal(options?.redirect, "error");
      return new Response('<h1>Glenisk Organic Peach Kefir 400g</h1>', { headers: { "content-type": "text/html" } });
    };
    assert.equal(await confirmedShopPageName(url), "Glenisk Organic Peach Kefir 400g");
    assert.equal(await confirmedShopPageName("https://example.com/products/123456"), null);
    assert.equal(calls, 1);
    globalThis.fetch = async () => new Response("Blocked", { status: 403 });
    assert.equal(await confirmedShopPageName(url), null);
    globalThis.fetch = async () => new Response("x".repeat(2_000_001), { headers: { "content-type": "text/html" } });
    assert.equal(await confirmedShopPageName(url), null);
    globalThis.fetch = async () => { throw new Error("Redirect or timeout"); };
    assert.equal(await confirmedShopPageName(url), null);
  } finally { globalThis.fetch = original; }
});