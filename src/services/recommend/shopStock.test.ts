import { test } from "node:test";
import assert from "node:assert/strict";

import { offeredInShop, shopStock } from "./shopStock";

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
