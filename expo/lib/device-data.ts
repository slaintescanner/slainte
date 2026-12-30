import AsyncStorage from "@react-native-async-storage/async-storage";

import { clearScans } from "./history";
import { removePack } from "./offline-pack";

// How the app looks is the phone's choice, not the account's, so it stays.
const KEPT = new Set(["slainte.appearance.v1"]);

/** Removes what the last person left on this phone: scans, scans waiting to send, calculator details, steps and walks. */
export async function clearDeviceData(): Promise<void> {
  clearScans();
  await removePack();
  try {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter((k) => k.startsWith("slainte.") && !KEPT.has(k)));
  } catch {
    // Storage that cannot be read holds nothing to show the next person either.
  }
}
