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

  test("nothing is on while the server's answer is not known", () => {
    for (const p of PURPOSES) expect(allowed(null, p)).toBe(false);
  });

  test("each switch says what it sends and to whom, and each use says where to turn it on", () => {
    expect(CONSENT_COPY.label_photos.detail).toMatch(/photos.*Google Gemini.*Lovable/);
    expect(CONSENT_COPY.shop_screenshots.detail).toMatch(/screenshots.*Google Gemini.*Lovable/);
    expect(CONSENT_COPY.agent.detail).toMatch(/messages.*remembers.*scans.*OpenAI.*Lovable/);
    expect(CONSENT_NOTE).toMatch(/off until you turn it on/);
    expect(CONSENT_NOTE).not.toMatch(/[—–]/);
    for (const p of PURPOSES) {
      expect(CONSENT_COPY[p].off).toMatch(/Settings, under AI processing/);
      expect(CONSENT_COPY[p].off).toContain(CONSENT_COPY[p].setting);
      expect(`${CONSENT_COPY[p].off}${CONSENT_COPY[p].detail}`).not.toMatch(/[—–]/);
    }
  });
});
