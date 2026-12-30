import AsyncStorage from "@react-native-async-storage/async-storage";

// Quick view has no files, so a pack is kept in the browser's own storage.
const KEY = "slainte.offline-file.v1";
let fetched: string | null = null;

export async function fetchPack(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("The pack did not download");
  fetched = await response.text();
  return fetched;
}

export async function keepFetchedPack(): Promise<void> {
  if (fetched !== null) await AsyncStorage.setItem(KEY, fetched);
  fetched = null;
}

export async function readPack(): Promise<string | null> {
  return AsyncStorage.getItem(KEY);
}

export async function dropPack(): Promise<void> {
  fetched = null;
  await AsyncStorage.removeItem(KEY);
}
