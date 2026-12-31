import { test } from "node:test";
import assert from "node:assert/strict";

import { offeredInShop, shopStock, canConfirmShopProduct, strictThenRelaxed } from "./shopStock";

test("a shop's own brand is sold there and another shop's own brand is not", () => {
  assert.equal(shopStock("supervalu", "SuperValu Signature Tastes"), "own");
  assert.equal(shopStock("supervalu", "Tesco Finest"), "elsewhere");
  assert.equal(shopStock("dunnes", "Dunnes Stores Simply Better"), "own");
  assert.equal(shopStock("dunnes", "Milbona (Lidl)"), "elsewhere");
  assert.equal(shopStock("tesco", "Marks & Spencer"), "elsewhere");
  assert.equal(shopStock("tesco", "Glenisk"), "unknown");
});

test("alternatives in a shop never include another retailer's own brand", () => {
  assert.equal(offeredInShop("supervalu", "Aldi", false, "dairy"), false);
  assert.equal(offeredInShop("supervalu", "Lidl", false, "dairy"), false);
  assert.equal(offeredInShop("supervalu", "Glenisk", false, "dairy"), true);
  assert.equal(offeredInShop("supervalu", "SuperValu", false, "dairy"), true);
});

test("Aldi only offers its own ranges, or a product seen on its own site", () => {
  assert.equal(offeredInShop("aldi", "Specially Selected", false, "dairy"), true);
  assert.equal(offeredInShop("aldi", "Glenisk", false, "dairy"), false);
  assert.equal(offeredInShop("aldi", "Glenisk", true, "dairy"), true);
  assert.equal(offeredInShop("aldi", "Tesco", false, "dairy"), false);
});

test("Boots offers other brands only on pharmacy shelves", () => {
  assert.equal(offeredInShop("boots", "CeraVe", false, "personal_care"), true);
  assert.equal(offeredInShop("boots", "Solgar", false, "supplements"), true);
  assert.equal(offeredInShop("boots", "Glenisk", false, "dairy"), false);
  assert.equal(offeredInShop("boots", "Boots", false, "snacks"), true);
});

test("only a server-linked barcode confirms shop stock", () => {
  assert.equal(canConfirmShopProduct(null, "5391234567890"), false);
  assert.equal(canConfirmShopProduct("5390000000000", "5391234567890"), false);
  assert.equal(canConfirmShopProduct("5391234567890", "5391234567890"), true);
});

test("relaxed search runs when strict candidates are all from other shops", async () => {
  const calls: boolean[] = [];
  const result = await strictThenRelaxed(async (strict) => {
    calls.push(strict);
    return (strict ? ["Tesco"] : ["Lacura"]).filter(brand => offeredInShop("aldi", brand, false, "personal_care"));
  });
  assert.deepEqual(calls, [true, false]);
  assert.deepEqual(result, ["Lacura"]);
});

test("a qualifying strict candidate keeps the relaxed pass unused", async () => {
  const calls: boolean[] = [];
  assert.deepEqual(await strictThenRelaxed(async strict => {
    calls.push(strict);
    return ["strict pick"];
  }), ["strict pick"]);
  assert.deepEqual(calls, [true]);
});

test("Lidl's Campo Largo and Freshona ranges are never offered in another shop", () => {
  assert.equal(offeredInShop("tesco", "Campo Largo", false, "confectionery"), false);
  assert.equal(offeredInShop("supervalu", "Freshona", false, "tinned"), false);
});
