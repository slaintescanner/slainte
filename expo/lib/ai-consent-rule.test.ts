import { describe, expect, test } from "bun:test";

import { AI_CONSENT_VERSION, AI_PURPOSES } from "../../src/lib/ai-consent";
import { allowed, CONSENT_ALLOW, CONSENT_COPY, CONSENT_DECLINE, CONSENT_VERSION, PURPOSES, stateFor } from "./ai-consent-rule";

const none = { version: CONSENT_VERSION, labelPhotos: false, shopScreenshots: false, agent: false };

describe("AI processing go-ahead", () => {
  test("the phone shows the wording the server counts", () => {
    expect(CONSENT_VERSION).toBe(AI_CONSENT_VERSION);
    expect([...PURPOSES].sort()).toEqual([...AI_PURPOSES].sort());
  });

  test("nothing is allowed until the person says so", () => {
    for (const p of PURPOSES) {
      expect(allowed(null, p)).toBe(false);
      expect(allowed(none, p)).toBe(false);
    }
  });

  test("allowing one use allows only that use", () => {
    const state = { ...none, labelPhotos: true };
    expect(allowed(state, "label_photos")).toBe(true);
    expect(allowed(state, "shop_screenshots")).toBe(false);
    expect(allowed(state, "agent")).toBe(false);
  });

  test("a go-ahead for other wording does not count", () => {
    expect(allowed({ version: CONSENT_VERSION + 1, labelPhotos: true, shopScreenshots: true, agent: true }, "agent")).toBe(false);
  });

  test("after an account switch the last person's answer is not used", () => {
    const kept = { userId: "anna", state: { ...none, agent: true } };
    expect(allowed(stateFor(kept, "anna"), "agent")).toBe(true);
    expect(stateFor(kept, "brian")).toBeNull();
    expect(stateFor(kept, null)).toBeNull();
    expect(allowed(stateFor(kept, "brian"), "agent")).toBe(false);
  });

  test("withdrawing turns the use off again", () => {
    const kept = { userId: "anna", state: { ...none, agent: false, labelPhotos: true } };
    expect(allowed(stateFor(kept, "anna"), "agent")).toBe(false);
    expect(allowed(stateFor(kept, "anna"), "label_photos")).toBe(true);
  });

  test("each sheet names who processes what, and why", () => {
    expect(CONSENT_COPY.label_photos.processor).toMatch(/Google Gemini.*Lovable/);
    expect(CONSENT_COPY.shop_screenshots.processor).toMatch(/Google Gemini.*Lovable/);
    expect(CONSENT_COPY.agent.processor).toMatch(/OpenAI.*Lovable/);
    expect(CONSENT_COPY.agent.sent).toMatch(/messages.*remembers.*scans/);
    for (const p of PURPOSES) {
      const c = CONSENT_COPY[p];
      for (const line of [c.title, c.sent, c.processor, c.reason]) {
        expect(line.length).toBeGreaterThan(10);
        expect(line).not.toMatch(/[—–]/);
      }
    }
    expect(CONSENT_ALLOW).toBe("Allow AI processing");
    expect(CONSENT_DECLINE).toBe("Not now");
  });
});
