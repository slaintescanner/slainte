import { z } from "zod/v4";

/**
 * Whether a person lets Sláinte send their things to an outside AI service. On unless they switch
 * it off in the app's Settings, one switch per use, because each sends something different:
 * - label_photos: photos of a pack, read by Google Gemini.
 * - shop_screenshots: screenshots of a shop page, read by Google Gemini.
 * - agent: messages, recent chat, remembered facts, scans and app details, answered by OpenAI.
 *
 * AI_CONSENT_VERSION stays in the answer because installed phone builds compare it with their own.
 */
export const AI_CONSENT_VERSION = 1;

export const AI_PURPOSES = ["label_photos", "shop_screenshots", "agent"] as const;
export const AiPurpose = z.enum(AI_PURPOSES);
export type AiPurpose = (typeof AI_PURPOSES)[number];

/** What the phone is told: which uses are on for this person. */
export const AiConsentState = z.object({
  version: z.number(),
  labelPhotos: z.boolean(),
  shopScreenshots: z.boolean(),
  agent: z.boolean(),
});
export type AiConsentState = z.infer<typeof AiConsentState>;

export interface AiConsentRow {
  purpose: string;
  allowed: boolean;
}

/** A use is on unless this person switched that use off. */
export function consentHolds(rows: readonly AiConsentRow[], purpose: AiPurpose): boolean {
  return !rows.some((r) => r.purpose === purpose && !r.allowed);
}

export function consentState(rows: readonly AiConsentRow[]): AiConsentState {
  return {
    version: AI_CONSENT_VERSION,
    labelPhotos: consentHolds(rows, "label_photos"),
    shopScreenshots: consentHolds(rows, "shop_screenshots"),
    agent: consentHolds(rows, "agent"),
  };
}
