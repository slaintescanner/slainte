import type { GetAiConsentOutput } from "./api.gen";

/**
 * The AI processing switches in Settings, one per use. Each is off until the person turns it on,
 * having read what that use sends and to whom; the server holds the answer and checks it before
 * anything is sent. CONSENT_VERSION names this wording and is the copy of AI_CONSENT_VERSION in
 * src/lib/ai-consent.ts, held equal by the test: raise both when what is sent, or to whom, changes.
 */
export const CONSENT_VERSION = 1;

export type Purpose = "label_photos" | "shop_screenshots" | "agent";
export const PURPOSES: Purpose[] = ["label_photos", "shop_screenshots", "agent"];

export interface ConsentCopy {
  /** The name of this use in Settings. */
  setting: string;
  /** Under the name in Settings: what turning it on sends, to whom and why. */
  detail: string;
  /** Shown where the use is, while its switch is off. */
  off: string;
}

export const CONSENT_COPY: Record<Purpose, ConsentCopy> = {
  label_photos: {
    setting: "Pack label photos",
    detail:
      "Sends the photos you take of a pack to Google Gemini, through Lovable's AI service, to read its ingredients and nutrition table.",
    off: "Reading label photos uses AI, which is off. Turn on Pack label photos in Settings, under AI processing.",
  },
  shop_screenshots: {
    setting: "Shop screenshots",
    detail:
      "Sends the screenshots you pick of a shop page to Google Gemini, through Lovable's AI service, to read the product's label.",
    off: "Reading screenshots uses AI, which is off. Turn on Shop screenshots in Settings, under AI processing.",
  },
  agent: {
    setting: "Ask Sláinte",
    detail:
      "Sends your messages, what the Agent remembers about you, your recent scans and your details from the rest of the app to OpenAI, through Lovable's AI service, to answer you.",
    off: "Ask Sláinte uses AI, which is off. Turn on Ask Sláinte in Settings, under AI processing.",
  },
};

/** Shown where a use is when the phone could not find out whether it is on: nothing is sent. */
export const CONSENT_UNKNOWN =
  "Sláinte could not check your AI settings, so nothing was sent. Check your connection and try again.";

/** Under the switches: what the switches do as a group. */
export const CONSENT_NOTE =
  "Each one is off until you turn it on, and nothing is sent to Google Gemini or OpenAI through Lovable's AI service while it is off. Barcode scanning works without them. Switching one off stops anything new being sent. It does not delete what is already saved.";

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
