import { useCallback, useSyncExternalStore } from "react";

import { type GetWalkSummaryOutput, getWalkSummary, type ListWalksBetweenOutput, listWalksBetween } from "./api.gen";

export type Walk = ListWalksBetweenOutput["walks"][number];
export type WalkSummary = GetWalkSummaryOutput;

type Snapshot = {
  status: "loading" | "failed" | "ready";
  walks: Walk[];
  /** True when the account holds more walks than are loaded here. */
  more: boolean;
  summary: WalkSummary | null;
};

// How many pages of 200 walks the phone keeps: enough for years of walking, and a stated limit beyond it.
const PAGES = 3;

// One copy of the person's walks and totals, shared by every screen of the walking section.
let snapshot: Snapshot = { status: "loading", walks: [], more: false, summary: null };
let busy = false;
const listeners = new Set<() => void>();

function set(next: Snapshot) {
  snapshot = next;
  for (const l of listeners) l();
}

async function everyWalk(): Promise<{ walks: Walk[]; more: boolean }> {
  const walks: Walk[] = [];
  let to: string | undefined;
  for (let page = 0; page < PAGES; page++) {
    const r = await listWalksBetween(to ? { to } : {});
    walks.push(...r.walks);
    const last = r.walks[r.walks.length - 1];
    if (!r.more || !last) return { walks, more: false };
    to = last.startedAt;
  }
  return { walks, more: true };
}

export function loadWalks() {
  if (busy) return;
  busy = true;
  if (snapshot.status === "failed") set({ ...snapshot, status: "loading" });
  Promise.all([everyWalk(), getWalkSummary()])
    .then(([all, summary]) => set({ status: "ready", walks: all.walks, more: all.more, summary }))
    .catch(() => set({ ...snapshot, status: snapshot.summary ? "ready" : "failed" }))
    .finally(() => {
      busy = false;
    });
}

/** Puts a walk the account just returned into the list at once, ahead of the next full read. */
export function rememberWalk(walk: Walk) {
  set({ ...snapshot, walks: [walk, ...snapshot.walks.filter((w) => w.id !== walk.id)].sort((a, b) => b.startedAt.localeCompare(a.startedAt)) });
}

export function forgetWalk(id: string) {
  set({ ...snapshot, walks: snapshot.walks.filter((w) => w.id !== id) });
}

export function rememberGoal(goalM: number) {
  if (snapshot.summary) set({ ...snapshot, summary: { ...snapshot.summary, goalM } });
}

/** Forget the walks when the person signs out. */
export function clearWalks() {
  set({ status: "loading", walks: [], more: false, summary: null });
}

export function useWalks() {
  return useSyncExternalStore(
    useCallback((l: () => void) => {
      listeners.add(l);
      return () => listeners.delete(l);
    }, []),
    () => snapshot,
    () => snapshot,
  );
}
