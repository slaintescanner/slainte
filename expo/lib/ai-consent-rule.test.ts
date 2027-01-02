import { describe, expect, test } from "bun:test";

import { AI_CONSENT_VERSION, AI_PURPOSES } from "../../src/lib/ai-consent";
import {
  allowed,
  CONSENT_COPY,
  CONSENT_NOTE,
  CONSENT_VERSION,
  PURPOSES,
  stateFor,
} from "./ai-consent-rule";

const on = { version: CONSENT_VERSION, labelPhotos: true, shopScreenshots: true, agent: true };

describe("AI processing switches", () => {
  test("the phone lists the uses the server checks", () => {
    expect(CONSENT_VERSION).toBe(AI_CONSENT_VERSION);
    expect([...PURPOSES].sort()).toEqual([...AI_PURPOSES].sort());
  });

  test("switching one use off switches off only that use", () => {
    const state = { ...on, agent: false };
    expect(allowed(state, "agent")).toBe(false);
    expect(allowed(state, "label_photos")).toBe(true);
    expect(allowed(state, "shop_screenshots")).toBe(true);
  });

  test("after an account switch the last person's switches are not used", () => {
    const kept = { userId: "anna", state: { ...on, agent: false } };
    expect(allowed(stateFor(kept, "anna"), "agent")).toBe(false);
    expect(stateFor(kept, "brian")).toBeNull();
    expect(stateFor(kept, null)).toBeNull();
  });

  test("Settings names who processes what, and each use says where to turn it back on", () => {
    expect(CONSENT_NOTE).toMatch(/Google Gemini.*OpenAI.*Lovable/);
    expect(CONSENT_NOTE).not.toMatch(/[—–]/);
    for (const p of PURPOSES) {
      expect(CONSENT_COPY[p].off).toMatch(/Settings, under AI processing/);
      expect(CONSENT_COPY[p].off).not.toMatch(/[—–]/);
    }
  });
});
