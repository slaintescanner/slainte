import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import type { Band } from "./bands";

export interface SavedScan {
  /** Missing on scans saved before account-only launch. */
  ownerId?: string;
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  band: Band | null;
  at: string;
}

const KEY = "slainte.scans.v1";
const LIMIT = 200;

let scans: SavedScan[] = [];
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  AsyncStorage.setItem(KEY, JSON.stringify(scans)).catch(() => {});
}

void AsyncStorage.getItem(KEY)
  .then((raw) => {
    if (raw) scans = JSON.parse(raw) as SavedScan[];
  })
  .catch(() => {})
  .finally(() => {
    loaded = true;
    emit();
  });

/** Newest first; opening a product again moves it to the top instead of adding a second row. */
export function recordScan(scan: Omit<SavedScan, "at">) {
  scans = [{ ...scan, at: new Date().toISOString() }, ...scans.filter((s) => s.barcode !== scan.barcode)].slice(0, LIMIT);
  persist();
  emit();
}

/** Assign old device scans once, without uploading or changing account history. */
export function claimLegacyScans(ownerId: string) {
  if (!loaded || !scans.some((s) => !s.ownerId)) return;
  scans = scans.map((s) => s.ownerId ? s : { ...s, ownerId });
  persist();
  emit();
}

/** Forgets every scan kept on this phone, for sign-out and account deletion. */
export function clearScans() {
  scans = [];
  emit();
}

export function removeScan(barcode: string): SavedScan | undefined {
  const removed = scans.find((s) => s.barcode === barcode);
  scans = scans.filter((s) => s.barcode !== barcode);
  persist();
  emit();
  return removed;
}

export function restoreScan(scan: SavedScan) {
  scans = [...scans.filter((s) => s.barcode !== scan.barcode), scan].sort((a, b) => (a.at < b.at ? 1 : -1));
  persist();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useScans(): { scans: SavedScan[]; loaded: boolean } {
  const list = useSyncExternalStore(subscribe, () => scans, () => scans);
  const ready = useSyncExternalStore(subscribe, () => loaded, () => loaded);
  return { scans: list, loaded: ready };
}
