import { useCallback, useSyncExternalStore } from "react";

import { type ListMyWalksOutput, listMyWalks } from "./api.gen";

export type Walk = ListMyWalksOutput["walks"][number];
export type WalkTotals = ListMyWalksOutput["totals"];

type Snapshot = { status: "loading" | "failed" | "ready"; walks: Walk[]; totals: WalkTotals | null };

// One copy of the person's walks, shared by the overview, the live map and a walk's own screen.
let snapshot: Snapshot = { status: "loading", walks: [], totals: null };
let busy = false;
const listeners = new Set<() => void>();

function set(next: Snapshot) {
  snapshot = next;
  for (const l of listeners) l();
}

export function loadWalks() {
  if (busy) return;
  busy = true;
  if (snapshot.status === "failed") set({ ...snapshot, status: "loading" });
  listMyWalks()
    .then((r) => set({ status: "ready", walks: r.walks, totals: r.totals }))
    .catch(() => set({ ...snapshot, status: snapshot.totals ? "ready" : "failed" }))
    .finally(() => {
      busy = false;
    });
}

/** Forget the walks when the person signs out. */
export function clearWalks() {
  set({ status: "loading", walks: [], totals: null });
}

export function useWalks() {
  const state = useSyncExternalStore(
    useCallback((l: () => void) => {
      listeners.add(l);
      return () => listeners.delete(l);
    }, []),
    () => snapshot,
    () => snapshot,
  );
  return state;
}
