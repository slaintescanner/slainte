import { useCallback, useEffect, useSyncExternalStore } from "react";

import { type GetMeOutput, getMe } from "./api.gen";
import { removePack } from "./offline-pack";
import { useWho } from "./who";

export type Membership = GetMeOutput;

// One membership answer per signed-in person, shared by every screen.
let cached: { userId: string; membership: Membership } | null = null;
let pending: string | null = null;
let failed = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function load(userId: string) {
  if (pending === userId) return;
  pending = userId;
  getMe()
    .then((membership) => {
      cached = { userId, membership };
      failed = false;
      // Offline Scanning comes with the membership and leaves with it.
      if (!membership.isMember) void removePack();
    })
    .catch(() => {
      failed = true;
    })
    .finally(() => {
      pending = null;
      emit();
    });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Who is signed in on this phone and whether they have Sláinte+, checked by the server. */
export function useAccount() {
  const { userId, email, loading } = useWho();
  const snapshot = useSyncExternalStore(subscribe, () => cached, () => cached);
  const didFail = useSyncExternalStore(subscribe, () => failed, () => failed);
  const membership = userId && snapshot?.userId === userId ? snapshot.membership : null;

  useEffect(() => {
    if (!userId) {
      cached = null;
      return;
    }
    if (cached?.userId !== userId) load(userId);
  }, [userId]);

  const refresh = useCallback(() => {
    if (!userId) return;
    failed = false;
    emit();
    load(userId);
  }, [userId]);

  return {
    loading,
    signedIn: !!userId,
    userId,
    email,
    membership,
    /** True while a signed-in person's membership is still being checked. */
    membershipLoading: !!userId && membership === null && !didFail,
    /** The membership check did not come back; `refresh` asks again. */
    membershipFailed: !!userId && membership === null && didFail,
    refresh,
  };
}
