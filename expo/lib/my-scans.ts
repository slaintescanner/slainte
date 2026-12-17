import { useCallback, useEffect, useSyncExternalStore } from "react";

import { deleteMyScan, listMyScans, saveMyScan } from "./api.gen";
import type { Band } from "./bands";
import { recordScan as recordLocal, removeScan as removeLocal, restoreScan as restoreLocal, type SavedScan, useScans } from "./history";
import { getAccessToken, useSession } from "./supabase-auth";

/** One row of "Your scans": from the account when signed in, otherwise from this phone. */
export interface ScanItem {
  key: string;
  /** The account's row, absent for a scan kept only on this phone. */
  id: string | null;
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  band: Band | null;
  irish: boolean;
  oneLiner: string | null;
  at: string;
}

type Remote = { userId: string; scans: ScanItem[] } | null;

let remote: Remote = null;
let failed = false;
let pending: string | null = null;
const listeners = new Set<() => void>();
// Removals wait out the Undo before they reach the account.
const removals = new Map<string, ReturnType<typeof setTimeout>>();
const UNDO_MS = 6500;

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function load(userId: string) {
  if (pending === userId) return;
  pending = userId;
  listMyScans()
    .then((r) => {
      remote = {
        userId,
        scans: r.scans
          .filter((s) => !removals.has(s.id))
          .map((s) => ({
            key: s.id,
            id: s.id,
            barcode: s.barcode,
            name: s.name,
            brand: s.brand,
            imageUrl: s.imageUrl,
            score: s.score,
            band: s.band,
            irish: s.irish,
            oneLiner: s.oneLiner,
            at: s.scannedAt,
          })),
      };
      failed = false;
    })
    .catch(() => {
      failed = true;
    })
    .finally(() => {
      pending = null;
      emit();
    });
}

function fromLocal(s: SavedScan): ScanItem {
  return { key: s.barcode, id: null, barcode: s.barcode, name: s.name, brand: s.brand, imageUrl: s.imageUrl, score: s.score, band: s.band, irish: false, oneLiner: null, at: s.at };
}

/** Keeps a scan: always on this phone, and in the account too when someone is signed in. */
export async function recordScan(scan: Omit<SavedScan, "at">) {
  recordLocal(scan);
  if (!(await getAccessToken())) return;
  try {
    await saveMyScan({ barcode: scan.barcode });
    if (remote) load(remote.userId);
  } catch {
    // The scan stays on this phone; the account list catches up on the next scan.
  }
}

/** Takes a scan off the list at once. Returns the way to put it back, or undefined when nothing was removed. */
export function removeScan(item: ScanItem): (() => void) | undefined {
  if (item.id === null) {
    const removed = removeLocal(item.barcode);
    return removed ? () => restoreLocal(removed) : undefined;
  }
  if (!remote) return undefined;
  const id = item.id;
  const before = remote;
  remote = { ...remote, scans: remote.scans.filter((s) => s.id !== id) };
  emit();
  removals.set(
    id,
    setTimeout(() => {
      removals.delete(id);
      deleteMyScan({ id }).catch(() => {
        if (remote?.userId === before.userId) load(before.userId);
      });
    }, UNDO_MS),
  );
  return () => {
    const timer = removals.get(id);
    if (timer === undefined) return;
    clearTimeout(timer);
    removals.delete(id);
    if (remote?.userId !== before.userId) return;
    remote = { ...remote, scans: [...remote.scans, item].sort((a, b) => (a.at < b.at ? 1 : -1)) };
    emit();
  };
}

export function useMyScans() {
  const { session, loading } = useSession();
  const userId = session?.user.id ?? null;
  const local = useScans();
  const snapshot = useSyncExternalStore(subscribe, () => remote, () => remote);
  const didFail = useSyncExternalStore(subscribe, () => failed, () => failed);
  const mine = userId && snapshot?.userId === userId ? snapshot.scans : null;

  useEffect(() => {
    if (!userId) {
      remote = null;
      failed = false;
      return;
    }
    if (remote?.userId !== userId) load(userId);
  }, [userId]);

  const refresh = useCallback(() => {
    if (userId) load(userId);
  }, [userId]);

  if (userId) {
    return { scans: mine ?? [], loaded: mine !== null, failed: mine === null && didFail, synced: true, refresh };
  }
  return { scans: local.scans.map(fromLocal), loaded: !loading && local.loaded, failed: false, synced: false, refresh };
}

export function scanDate(iso: string): string {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return "Today";
  if (days < 2) return "Yesterday";
  return d.toLocaleDateString("en-IE", { day: "numeric", month: "short", year: days > 300 ? "numeric" : undefined });
}

export function matchesScan(scan: ScanItem, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const text = `${scan.name} ${scan.brand ?? ""} ${scan.barcode}`.toLowerCase();
  return words.every((w) => text.includes(w));
}
