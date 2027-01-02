import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { AI_CONSENT_VERSION, AI_PURPOSES, type AiConsentState, type AiPurpose, consentHolds, consentState } from "@/lib/ai-consent";
import { apiError } from "@/lib/api-route";

type Db = SupabaseClient<Database>;

/** The status the phone reads as "this use is off for this person": nothing was sent anywhere. */
export const AI_CONSENT_NEEDED = 412;

async function rowsFor(db: Db, userId: string) {
  const { data, error } = await db.from("ai_consents").select("purpose, allowed, version").eq("user_id", userId);
  if (error) throw error;
  return data;
}

export async function aiConsentFor(db: Db, userId: string): Promise<AiConsentState> {
  return consentState(await rowsFor(db, userId));
}

/**
 * Stops a phone request before anything leaves for an AI service unless this person has turned
 * this use on in Settings. Call it before any AI call in the handler, with the caller's own client.
 * A record that cannot be read throws too, so a failed check never sends anything.
 */
export async function requireAiConsent(db: Db, userId: string, purpose: AiPurpose): Promise<void> {
  if (!consentHolds(await rowsFor(db, userId), purpose)) throw apiError(AI_CONSENT_NEEDED, "AI processing is off in Settings");
}

async function set(db: Db, userId: string, purposes: readonly AiPurpose[], allowed: boolean): Promise<AiConsentState> {
  const granted_at = new Date().toISOString();
  const { error } = await db
    .from("ai_consents")
    .upsert(
      purposes.map((purpose) => ({ user_id: userId, purpose, version: AI_CONSENT_VERSION, allowed, granted_at })),
      { onConflict: "user_id,purpose" },
    );
  if (error) throw error;
  return aiConsentFor(db, userId);
}

/**
 * Turns one use on, for the wording the app showed. An app showing older wording is refused, so a
 * yes is only ever kept against the wording in force.
 */
export async function allowAi(db: Db, userId: string, purpose: AiPurpose, shownVersion: number): Promise<AiConsentState> {
  if (shownVersion !== AI_CONSENT_VERSION) throw apiError(409, "This app shows older AI wording. Update Sláinte to turn this on.");
  return set(db, userId, [purpose], true);
}

/** Switches one use off, or all of them when none is named. Nothing already saved is touched. */
export async function withdrawAi(db: Db, userId: string, purpose?: AiPurpose): Promise<AiConsentState> {
  return set(db, userId, purpose ? [purpose] : AI_PURPOSES, false);
}
