import { test } from "node:test";
import assert from "node:assert/strict";

import { AI_CONSENT_VERSION, AI_PURPOSES, consentHolds, consentState } from "./ai-consent";

const yes = (purpose: string) => ({ purpose, allowed: true, version: AI_CONSENT_VERSION });
const no = (purpose: string) => ({ purpose, allowed: false, version: AI_CONSENT_VERSION });

test("every use is off for someone who never touched the setting", () => {
  assert.deepEqual(consentState([]), { version: AI_CONSENT_VERSION, labelPhotos: false, shopScreenshots: false, agent: false });
});

test("turning one use on turns on only that use", () => {
  for (const purpose of AI_PURPOSES) {
    for (const other of AI_PURPOSES) assert.equal(consentHolds([yes(purpose)], other), other === purpose);
  }
});

test("a use switched off again is off", () => {
  assert.equal(consentHolds([no("agent")], "agent"), false);
  assert.equal(consentHolds([yes("label_photos"), no("agent")], "label_photos"), true);
});

test("a yes given earlier, on the old permission screen or the old switch, still counts", () => {
  assert.equal(consentState([yes("label_photos")]).labelPhotos, true);
});

test("a yes to older wording stops counting once the wording changes", () => {
  assert.equal(consentHolds([{ purpose: "agent", allowed: true, version: AI_CONSENT_VERSION - 1 }], "agent"), false);
});
