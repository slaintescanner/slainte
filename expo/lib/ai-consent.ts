import { useEffect, useSyncExternalStore } from "react";

import { allowed, type ConsentState, CONSENT_VERSION, type Purpose, stateFor } from "./ai-consent-rule";
import { allowAiProcessing, ApiError, getAiConsent, withdrawAiProcessing } from "./api.gen";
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

/** The server's answer when this use is off for this person: nothing was sent on. */
export function switchedOff(error: unknown): boolean {
  return error instanceof ApiError && error.status === 412;
}

/**
 * Asked before anything is sent: whether this use is on for this person. A kept yes is used as it
 * is, since the server checks again; anything else is asked afresh, so a switch turned on elsewhere
 * counts. Throws when the server cannot be asked, and the caller then sends nothing.
 */
export async function consentFor(userId: string | null, purpose: Purpose): Promise<boolean> {
  if (!userId) return false;
  if (allowed(stateFor(kept, userId), purpose)) return true;
  return allowed(keep(userId, await getAiConsent()), purpose);
}

/** Turns one use on. */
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

/** For Settings: which uses are on for the signed-in person, null while it is not known. */
export function useConsentState(): {
  userId: string | null;
  state: ConsentState | null;
  reload: () => Promise<void>;
} {
  const { userId } = useWho();
  const snapshot = useSyncExternalStore(
    subscribe,
    () => kept,
    () => kept,
  );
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

/**
 * For a screen that sends something to AI: whether that use is on, null while it is not known.
 * It follows the switch in Settings, so the screen opens up as soon as the person turns it on.
 */
export function useConsent(purpose: Purpose): { userId: string | null; on: boolean | null } {
  const { userId, state, reload } = useConsentState();
  useEffect(() => {
    // Not knowing is not a yes: the send asks again and sends nothing without an answer.
    if (userId && !state) reload().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, state === null]);
  return { userId, on: state ? allowed(state, purpose) : null };
}
