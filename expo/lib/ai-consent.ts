import { useEffect, useSyncExternalStore } from "react";

import { type ConsentState, CONSENT_VERSION, type Purpose, stateFor } from "./ai-consent-rule";
import { allowAiProcessing, getAiConsent, withdrawAiProcessing } from "./api.gen";
import { useWho } from "./who";

// The server's answer for whoever is signed in, kept in memory only: it is never written to the
// device, and the server checks the same record again before anything is sent.
let kept: { userId: string; state: ConsentState } | null = null;
const listeners = new Set<() => void>();

function keep(userId: string, state: ConsentState): ConsentState {
  kept = { userId, state };
  for (const l of listeners) l();
  return state;
}

/** Drops what the phone believes, so the next use asks the server again. */
export function forgetConsent() {
  kept = null;
  for (const l of listeners) l();
}

/** What this person has allowed: the kept answer when it is theirs, else asked of the server. */
export async function readConsent(userId: string): Promise<ConsentState> {
  return stateFor(kept, userId) ?? keep(userId, await getAiConsent());
}

/** Records the person's go-ahead for one use, at the wording this app showed them. */
export async function allowConsent(userId: string, purpose: Purpose): Promise<ConsentState> {
  return keep(userId, await allowAiProcessing({ purpose, version: CONSENT_VERSION }));
}

export async function withdrawConsent(userId: string, purpose: Purpose): Promise<ConsentState> {
  return keep(userId, await withdrawAiProcessing({ purpose }));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** For Settings: what the signed-in person has allowed, null while it is not known. */
export function useConsentState(): { userId: string | null; state: ConsentState | null; reload: () => Promise<void> } {
  const { userId } = useWho();
  const snapshot = useSyncExternalStore(subscribe, () => kept, () => kept);
  const reload = async () => {
    if (!userId) return;
    keep(userId, await getAiConsent());
  };
  useEffect(() => {
    // Someone else signed in: what the last person allowed is not theirs.
    if (kept && kept.userId !== userId) forgetConsent();
  }, [userId]);
  return { userId, state: stateFor(snapshot, userId), reload };
}
