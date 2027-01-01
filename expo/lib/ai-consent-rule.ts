import type { GetAiConsentOutput } from "./api.gen";

/**
 * The wording shown before anything of the person's is sent to an outside AI service, one per use.
 * CONSENT_VERSION is the copy of AI_CONSENT_VERSION in src/lib/ai-consent.ts, held equal by the test:
 * when what is sent, who processes it or why changes, change the wording here and raise both.
 */
export const CONSENT_VERSION = 1;

export type Purpose = "label_photos" | "shop_screenshots" | "agent";
export const PURPOSES: Purpose[] = ["label_photos", "shop_screenshots", "agent"];

export interface ConsentCopy {
  /** The name of this use in Settings. */
  setting: string;
  title: string;
  sent: string;
  processor: string;
  reason: string;
}

export const CONSENT_COPY: Record<Purpose, ConsentCopy> = {
  label_photos: {
    setting: "Pack label photos",
    title: "Read the label with AI?",
    sent: "The photos you take of this pack.",
    processor: "Google Gemini, through Lovable's AI service.",
    reason: "To read the name, ingredients and nutrition off the pack, so Sláinte can score it.",
  },
  shop_screenshots: {
    setting: "Shop screenshots",
    title: "Read your screenshots with AI?",
    sent: "The screenshots you choose.",
    processor: "Google Gemini, through Lovable's AI service.",
    reason: "To read the product's name, ingredients and nutrition, so Sláinte can score it.",
  },
  agent: {
    setting: "Ask Sláinte",
    title: "Answer with AI?",
    sent: "Your messages and recent chat, what Sláinte remembers about you, your recent scans, your Protein calculator details, this week's steps, your workouts, walk totals and shopping list.",
    processor: "OpenAI, through Lovable's AI service.",
    reason: "To give you an answer that fits you.",
  },
};

export const CONSENT_ALLOW = "Allow AI processing";
export const CONSENT_DECLINE = "Not now";
export const CONSENT_NOTE = "Nothing is sent unless you allow it. You can withdraw this in Settings.";

export type ConsentState = GetAiConsentOutput;

/** Whether the server's answer allows this use, at the wording this app shows. */
export function allowed(state: ConsentState | null, purpose: Purpose): boolean {
  if (!state || state.version !== CONSENT_VERSION) return false;
  return purpose === "label_photos" ? state.labelPhotos : purpose === "shop_screenshots" ? state.shopScreenshots : state.agent;
}

/** An answer kept on the phone counts only for the person it was given for, never for whoever signs in next. */
export function stateFor(kept: { userId: string; state: ConsentState } | null, userId: string | null): ConsentState | null {
  return kept && userId && kept.userId === userId ? kept.state : null;
}
