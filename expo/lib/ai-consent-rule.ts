import type { GetAiConsentOutput } from "./api.gen";

/**
 * The AI processing switches in Settings, one per use. Each is on unless the person switches it off;
 * the server holds the answer and checks it before anything is sent. CONSENT_VERSION is the copy of
 * AI_CONSENT_VERSION in src/lib/ai-consent.ts, held equal by the test.
 */
export const CONSENT_VERSION = 1;

export type Purpose = "label_photos" | "shop_screenshots" | "agent";
export const PURPOSES: Purpose[] = ["label_photos", "shop_screenshots", "agent"];

export interface ConsentCopy {
  /** The name of this use in Settings. */
  setting: string;
  /** Shown where the use is, after the server refused it because the switch is off. */
  off: string;
}

export const CONSENT_COPY: Record<Purpose, ConsentCopy> = {
  label_photos: {
    setting: "Pack label photos",
    off: "AI reading of label photos is switched off. Turn it back on in Settings, under AI processing.",
  },
  shop_screenshots: {
    setting: "Shop screenshots",
    off: "AI reading of screenshots is switched off. Turn it back on in Settings, under AI processing.",
  },
  agent: {
    setting: "Ask Sláinte",
    off: "Ask Sláinte is switched off. Turn it back on in Settings, under AI processing.",
  },
};

/** Under the switches: who processes what, and what switching off does. */
export const CONSENT_NOTE =
  "Pack photos and shop screenshots are read by Google Gemini, and Ask Sláinte is answered by OpenAI, both through Lovable's AI service. Ask Sláinte is sent your messages, what it remembers about you, your recent scans and your details from the rest of the app. Switching one off stops anything new being sent. It does not delete what is already saved.";

export type ConsentState = GetAiConsentOutput;

/** Whether this use is on, by the server's answer. */
export function allowed(state: ConsentState | null, purpose: Purpose): boolean {
  if (!state) return false;
  return purpose === "label_photos"
    ? state.labelPhotos
    : purpose === "shop_screenshots"
      ? state.shopScreenshots
      : state.agent;
}

/** An answer kept on the phone counts only for the person it was given for, never for whoever signs in next. */
export function stateFor(
  kept: { userId: string; state: ConsentState } | null,
  userId: string | null,
): ConsentState | null {
  return kept && userId && kept.userId === userId ? kept.state : null;
}
