import { test } from "node:test";
import assert from "node:assert/strict";

import { LIFETIME_CAP, lifetimePlacesLeft } from "./entitlement";

test("the lifetime launch offer is capped at 1,000 paid places", () => {
  assert.equal(LIFETIME_CAP, 1000);
  assert.equal(lifetimePlacesLeft(0), 1000);
  assert.equal(lifetimePlacesLeft(999), 1);
  assert.equal(lifetimePlacesLeft(1000), 0);
  assert.equal(lifetimePlacesLeft(1004), 0);
});
