import { test } from "node:test";
import assert from "node:assert/strict";

import { AI_CONSENT_VERSION, consentHolds, consentState } from "./ai-consent";

test("nobody is taken to have agreed: no record means nothing is allowed", () => {
  assert.deepEqual(consentState([]), { version: AI_CONSENT_VERSION, labelPhotos: false, shopScreenshots: false, agent: false });
});

test("a go-ahead for one use does not cover another", () => {
  const rows = [{ purpose: "label_photos", version: AI_CONSENT_VERSION }];
  assert.equal(consentHolds(rows, "label_photos"), true);
  assert.equal(consentHolds(rows, "shop_screenshots"), false);
  assert.equal(consentHolds(rows, "agent"), false);
});

test("a go-ahead for older wording stops counting when the wording changes", () => {
  const rows = [{ purpose: "agent", version: 1 }];
  assert.equal(consentHolds(rows, "agent", 1), true);
  assert.equal(consentHolds(rows, "agent", 2), false);
});

test("withdrawing one use leaves the others as they were", () => {
  const before = [
    { purpose: "label_photos", version: AI_CONSENT_VERSION },
    { purpose: "agent", version: AI_CONSENT_VERSION },
  ];
  const after = before.filter((r) => r.purpose !== "agent");
  assert.equal(consentState(after).agent, false);
  assert.equal(consentState(after).labelPhotos, true);
});
