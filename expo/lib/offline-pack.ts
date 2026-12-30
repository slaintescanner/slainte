import AsyncStorage from "@react-native-async-storage/async-storage";
import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";
import { useSyncExternalStore } from "react";

import { type GetOfflinePackOutput, getOfflinePack } from "./api.gen";
import { dropPack, fetchPack, keepFetchedPack, readPack } from "./offline-file";
import { findInPack, isPack, type PackProduct } from "./offline-pack-rule";

export type PackOnServer = NonNullable<GetOfflinePackOutput["pack"]>;
export type KeptPack = Pick<PackOnServer, "version" | "createdAt" | "count" | "bytes">;

// Sláinte+ members only: the server hands the pack over, and it leaves the phone with the membership or the account.
const KEY = "slainte.offline-pack.v1";

let kept: KeptPack | null = null;
let text: string | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const ready = AsyncStorage.getItem(KEY)
  .then((raw) => {
    kept = raw ? (JSON.parse(raw) as KeptPack) : null;
  })
  .catch(() => {})
  .finally(emit);

export async function serverPack(): Promise<PackOnServer | null> {
  return (await getOfflinePack()).pack;
}

/** Downloads a pack and swaps it in. The one already on the phone stays in use until the new one has been checked. */
export async function downloadPack(pack: PackOnServer): Promise<void> {
  const next = await fetchPack(pack.url);
  const sum = await digestStringAsync(CryptoDigestAlgorithm.SHA256, next);
  if (sum.toLowerCase() !== pack.sha256.toLowerCase() || !isPack(next)) throw new Error("The pack arrived damaged");
  await keepFetchedPack();
  text = null;
  kept = { version: pack.version, createdAt: pack.createdAt, count: pack.count, bytes: pack.bytes };
  await AsyncStorage.setItem(KEY, JSON.stringify(kept));
  emit();
}

export async function removePack(): Promise<void> {
  await ready;
  kept = null;
  text = null;
  await AsyncStorage.removeItem(KEY).catch(() => {});
  await dropPack().catch(() => {});
  emit();
}

/** What the pack says about a barcode. `pack` is null when none is on this phone. */
export async function offlineLookup(barcode: string): Promise<{ pack: KeptPack | null; product: PackProduct | null }> {
  await ready;
  if (!kept) return { pack: null, product: null };
  text ??= await readPack().catch(() => null);
  if (!text) return { pack: null, product: null };
  return { pack: kept, product: findInPack(text, barcode) };
}

export function useKeptPack(): KeptPack | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => kept,
    () => kept,
  );
}
