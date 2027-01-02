import { z } from "zod/v4";

/**
 * Whether a person lets Sláinte send their things to an outside AI service. Off until they turn it
 * on in the app's Settings, one switch per use, because each sends something different:
 * - label_photos: photos of a pack, read by Google Gemini.
 * - shop_screenshots: screenshots of a shop page, read by Google Gemini.
 * - agent: messages, recent chat, remembered facts, scans and app details, answered by OpenAI.
 *
 * AI_CONSENT_VERSION names the wording the person agreed to. Raise it when what is sent, or who it is
 * sent to, changes: every earlier yes then stops counting until the person turns the switch on again.
 * Installed phone builds send and compare this number, so it also stays in the answer.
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
  version: number;
}

/**
 * A use is on only when this person turned that use on, for the wording in force now. No record,
 * a record switched off, or a yes to older wording all mean off: a yes is never assumed.
 */
export function consentHolds(rows: readonly AiConsentRow[], purpose: AiPurpose): boolean {
  return rows.some((r) => r.purpose === purpose && r.allowed === true && r.version === AI_CONSENT_VERSION);
}

export function consentState(rows: readonly AiConsentRow[]): AiConsentState {
  return {
    version: AI_CONSENT_VERSION,
    labelPhotos: consentHolds(rows, "label_photos"),
    shopScreenshots: consentHolds(rows, "shop_screenshots"),
    agent: consentHolds(rows, "agent"),
  };
}
