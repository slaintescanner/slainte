import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { AI_CONSENT_VERSION, type AiConsentState, type AiPurpose, consentHolds, consentState } from "@/lib/ai-consent";
import { apiError } from "@/lib/api-route";

type Db = SupabaseClient<Database>;

/** The status the phone reads as "ask this person first": nothing was sent anywhere. */
export const AI_CONSENT_NEEDED = 412;

async function rowsFor(db: Db, userId: string) {
  const { data, error } = await db.from("ai_consents").select("purpose, version").eq("user_id", userId);
  if (error) throw error;
  return data;
}

export async function aiConsentFor(db: Db, userId: string): Promise<AiConsentState> {
  return consentState(await rowsFor(db, userId));
}

/**
 * Stops a phone request before anything leaves for an AI service, unless this person has allowed
 * this use at the wording in force. Call it first in the handler, with the caller's own client.
 */
export async function requireAiConsent(db: Db, userId: string, purpose: AiPurpose): Promise<void> {
  if (!consentHolds(await rowsFor(db, userId), purpose)) throw apiError(AI_CONSENT_NEEDED, "AI processing not allowed yet");
}

/** Records a go-ahead for the wording the person was shown; older wording is refused. */
export async function allowAi(db: Db, userId: string, purpose: AiPurpose, shownVersion: number): Promise<AiConsentState> {
  if (shownVersion !== AI_CONSENT_VERSION) throw apiError(409, "This wording has changed. Update Sláinte to continue.");
  const { error } = await db
    .from("ai_consents")
    .upsert({ user_id: userId, purpose, version: AI_CONSENT_VERSION, granted_at: new Date().toISOString() }, { onConflict: "user_id,purpose" });
  if (error) throw error;
  return aiConsentFor(db, userId);
}

/** Withdraws one use, or all of them when none is named. Nothing already saved is touched. */
export async function withdrawAi(db: Db, userId: string, purpose?: AiPurpose): Promise<AiConsentState> {
  const removal = db.from("ai_consents").delete().eq("user_id", userId);
  const { error } = await (purpose ? removal.eq("purpose", purpose) : removal);
  if (error) throw error;
  return aiConsentFor(db, userId);
}
