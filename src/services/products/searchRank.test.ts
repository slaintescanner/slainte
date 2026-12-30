import { test } from "node:test";
import assert from "node:assert/strict";

import { searchRank } from "./searchRank";

test("a brand's own scored products lead a search for the brand", () => {
  const tayto = searchRank({ name: "Cheese & Onion Crisps", brand: "Tayto", score: 31 }, "tayto");
  const stray = searchRank({ name: "1956 BBQ Ribs", brand: "Other", score: 40 }, "tayto");
  assert.ok(tayto < stray);
});

test("within a brand, products with a score come before those without", () => {
  const scored = searchRank({ name: "Mayonnaise", brand: "Ballymaloe", score: 46 }, "ballymaloe mayo");
  const unscored = searchRank({ name: "Relish", brand: "Ballymaloe", score: null }, "ballymaloe mayo");
  assert.ok(scored < unscored);
});

test("accents do not hide a brand match", () => {
  assert.equal(searchRank({ name: "Chips", brand: "Blanco Niño", score: 57 }, "blanco nino"), 0);
});
