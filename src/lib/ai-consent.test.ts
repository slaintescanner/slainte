import { test } from "node:test";
import assert from "node:assert/strict";

import { AI_CONSENT_VERSION, consentHolds, consentState } from "./ai-consent";

test("AI processing is on for someone who never touched the setting", () => {
  assert.deepEqual(consentState([]), { version: AI_CONSENT_VERSION, labelPhotos: true, shopScreenshots: true, agent: true });
});

test("switching one use off leaves the others on", () => {
  const rows = [{ purpose: "agent", allowed: false }];
  assert.equal(consentHolds(rows, "agent"), false);
  assert.equal(consentHolds(rows, "label_photos"), true);
  assert.equal(consentHolds(rows, "shop_screenshots"), true);
});

test("switching a use back on allows it again", () => {
  assert.equal(consentHolds([{ purpose: "agent", allowed: true }], "agent"), true);
});

test("a go-ahead given on the old permission screen still counts", () => {
  assert.equal(consentState([{ purpose: "label_photos", allowed: true }]).labelPhotos, true);
});
