import { z } from "zod/v4";

/**
 * The go-ahead a person gives before anything of theirs is sent to an outside AI service.
 * One per use, because each sends something different to a different processor:
 * - label_photos: photos of a pack, read by Google Gemini.
 * - shop_screenshots: screenshots of a shop page, read by Google Gemini.
 * - agent: messages, recent chat, remembered facts and recent scans, answered by OpenAI.
 *
 * Raise AI_CONSENT_VERSION when what is sent, who processes it or why changes: every earlier
 * go-ahead then stops counting and the person is asked again with the new wording.
 */
export const AI_CONSENT_VERSION = 1;

export const AI_PURPOSES = ["label_photos", "shop_screenshots", "agent"] as const;
export const AiPurpose = z.enum(AI_PURPOSES);
export type AiPurpose = (typeof AI_PURPOSES)[number];

/** What the phone is told: the wording version in force and which uses this person has allowed. */
export const AiConsentState = z.object({
  version: z.number(),
  labelPhotos: z.boolean(),
  shopScreenshots: z.boolean(),
  agent: z.boolean(),
});
export type AiConsentState = z.infer<typeof AiConsentState>;

export interface AiConsentRow {
  purpose: string;
  version: number;
}

/** A go-ahead counts only for its own use and only at the wording in force. */
export function consentHolds(rows: readonly AiConsentRow[], purpose: AiPurpose, version: number = AI_CONSENT_VERSION): boolean {
  return rows.some((r) => r.purpose === purpose && r.version === version);
}

export function consentState(rows: readonly AiConsentRow[], version: number = AI_CONSENT_VERSION): AiConsentState {
  return {
    version,
    labelPhotos: consentHolds(rows, "label_photos", version),
    shopScreenshots: consentHolds(rows, "shop_screenshots", version),
    agent: consentHolds(rows, "agent", version),
  };
}
