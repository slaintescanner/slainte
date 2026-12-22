import { test } from "node:test";
import assert from "node:assert/strict";

import { tidyReply } from "./assistant.server";
import { asListShop, searchTerms } from "./shopCatalogue.server";

test("replies never carry em or en dashes, or markdown marks", () => {
  assert.equal(tidyReply("Oats — a good start"), "Oats, a good start");
  assert.equal(tidyReply("Aim for 100–120 g"), "Aim for 100 to 120 g");
  assert.equal(tidyReply("**Bold** pick\n\n\n\n# Title"), "Bold pick\n\nTitle");
});

test("shopping lists can only be saved for SuperValu", () => {
  assert.equal(asListShop("supervalu"), "supervalu");
  assert.equal(asListShop("dunnes"), null);
  assert.equal(asListShop(null), null);
});

test("a product search keeps the telling words and drops filler and symbols", () => {
  assert.deepEqual(searchTerms("Greek yogurt with the honey"), ["greek", "yogurt", "honey"]);
  assert.deepEqual(searchTerms("a b %_"), []);
});
