import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { ApiError, deleteMyScan, getProduct, listMyScans, saveMyScan } from "./api.gen";
import type { Band } from "./bands";
import { inTime } from "./in-time";
import { mergeScanHistory, removedElsewhere } from "./scan-history-rule";
import { type WaitingScan, afterSend, worthRetrying } from "./scan-queue-rule";
import { matchesText } from "./scan-search";
import { supabase } from "../integrations/supabase/client";
import { claimLegacyScans, recordScan as recordLocal, removeScan as removeLocal, restoreScan as restoreLocal, type SavedScan, useScans } from "./history";
import { useWho } from "./who";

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
// A scan sent while the list was loading asks for one more read.
let again = false;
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
  inTime(listMyScans(), 20000)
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
      void forgetRemoved(userId, r.scans);
    })
    .catch(() => {
      failed = true;
    })
    .finally(() => {
      pending = null;
      emit();
      if (again) {
        again = false;
        load(userId);
      }
    });
}

// Scans made with no signal wait here, with the time they were made, until the account takes them.
const QUEUE = "slainte.scan-queue.v1";
let sending = false;

async function waiting(): Promise<WaitingScan[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE);
    return raw ? (JSON.parse(raw) as WaitingScan[]) : [];
  } catch {
    return [];
  }
}

/** Sends this person's waiting scans to their account. Resolves true when at least one went through. */
export async function flushScans(userId: string): Promise<boolean> {
  if (sending) return false;
  sending = true;
  try {
    const mine = (await waiting()).filter((w) => w.ownerId === userId);
    if (mine.length === 0) return false;
    const done: WaitingScan[] = [];
    let sent = false;
    for (const w of mine) {
      try {
        // A barcode no one has scanned before joins the catalogue first; one nobody knows is let go.
        if (w.lookUp && (await getProduct({ barcode: w.barcode, scanned: true })).reason === "network_error") continue;
        await saveMyScan({ barcode: w.barcode, scannedAt: w.at });
        done.push(w);
        sent = true;
      } catch (error) {
        if (!worthRetrying(error instanceof ApiError ? error.status : null)) done.push(w);
      }
    }
    // Read again: a scan may have joined the queue while these were sending.
    await AsyncStorage.setItem(QUEUE, JSON.stringify(afterSend(await waiting(), done))).catch(() => {});
    return sent;
  } finally {
    sending = false;
  }
}

// Which barcodes the account's own list has shown on this phone. One that was there and is gone was
// removed somewhere else, so its copy on this phone goes too.
const SEEN = "slainte.scans-seen.v1";

async function forgetRemoved(userId: string, account: { barcode: string }[]) {
  try {
    const raw = await AsyncStorage.getItem(SEEN);
    const last = raw ? (JSON.parse(raw) as { userId: string; barcodes: string[] }) : null;
    const seen = last?.userId === userId ? last.barcodes : [];
    const now = account.map((s) => s.barcode);
    const queued = (await waiting()).filter((w) => w.ownerId === userId).map((w) => w.barcode);
    for (const barcode of removedElsewhere(seen, now, queued)) removeLocal(barcode);
    await AsyncStorage.setItem(SEEN, JSON.stringify({ userId, barcodes: now }));
  } catch {
    // The phone keeps its copies.
  }
}

async function enqueue(scan: WaitingScan) {
  const queue = [...(await waiting()), scan].slice(-200);
  await AsyncStorage.setItem(QUEUE, JSON.stringify(queue)).catch(() => {});
}

/** Keeps a barcode scanned with no signal that this phone knows nothing about, to be looked up and saved later. */
export async function saveForLater(barcode: string) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  const ownerId = data.session.user.id;
  if ((await waiting()).some((w) => w.ownerId === ownerId && w.barcode === barcode)) return;
  await enqueue({ ownerId, barcode, at: new Date().toISOString(), lookUp: true });
}

function sync(userId: string) {
  load(userId);
  void flushScans(userId).then((sent) => {
    if (!sent) return;
    if (pending === userId) again = true;
    else load(userId);
  });
}

function fromLocal(s: SavedScan): ScanItem {
  return { key: s.barcode, id: null, barcode: s.barcode, name: s.name, brand: s.brand, imageUrl: s.imageUrl, score: s.score, band: s.band, irish: false, oneLiner: null, at: s.at };
}

/** Keeps a scan for its signed-in owner on this phone and in the account. */
export async function recordScan(scan: Omit<SavedScan, "at">) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  const ownerId = data.session.user.id;
  const at = new Date().toISOString();
  recordLocal({ ...scan, ownerId });
  try {
    await saveMyScan({ barcode: scan.barcode, scannedAt: at });
    if (remote) sync(remote.userId);
  } catch (error) {
    // No signal or a server hiccup: the scan waits on this phone and is sent, with its own time, when the list next loads.
    if (!worthRetrying(error instanceof ApiError ? error.status : null)) return;
    await enqueue({ ownerId, barcode: scan.barcode, at });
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
  // The phone backup must not reappear when its account row is removed.
  const localCopy = removeLocal(item.barcode);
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
    if (localCopy) restoreLocal(localCopy);
    remote = { ...remote, scans: [...remote.scans, item].sort((a, b) => (a.at < b.at ? 1 : -1)) };
    emit();
  };
}

export function useMyScans() {
  const { userId, loading } = useWho();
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
    if (local.loaded) claimLegacyScans(userId);
    if (remote?.userId !== userId) sync(userId);
  }, [userId, local.loaded]);

  const refresh = useCallback(() => {
    if (userId) sync(userId);
  }, [userId]);

  if (userId) {
    return { scans: mergeScanHistory(mine ?? [], local.scans.filter((s) => s.ownerId === userId).map(fromLocal)), loaded: mine !== null && local.loaded, failed: mine === null && didFail, synced: true, refresh };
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
  return matchesText(`${scan.name} ${scan.brand ?? ""} ${scan.barcode}`, query);
}
