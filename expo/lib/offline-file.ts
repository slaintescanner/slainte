import { File, Paths } from "expo-file-system";

// The pack lives in one file the phone never backs up as the person's own data. A new pack is
// written beside it and takes its place only once it has been checked.
const FILE = "slainte-offline-pack.txt";
const NEXT = "slainte-offline-pack.next.txt";
const file = (name: string) => new File(Paths.document, name);

export async function fetchPack(url: string): Promise<string> {
  const next = file(NEXT);
  if (next.exists) next.delete();
  const saved = await File.downloadFileAsync(url, next);
  return saved.text();
}

/** Puts the pack just fetched in place of the old one. */
export async function keepFetchedPack(): Promise<void> {
  await file(NEXT).move(file(FILE), { overwrite: true });
}

export async function readPack(): Promise<string | null> {
  const kept = file(FILE);
  return kept.exists ? kept.text() : null;
}

export async function dropPack(): Promise<void> {
  for (const name of [FILE, NEXT]) {
    const f = file(name);
    if (f.exists) f.delete();
  }
}
