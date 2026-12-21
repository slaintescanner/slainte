/** Keeps the most recently opened entries, so the phone never stores more than `limit` products. */
export function keepNewest<T extends { at: number }>(entries: Record<string, T>, limit: number): Record<string, T> {
  const keys = Object.keys(entries);
  if (keys.length <= limit) return entries;
  const kept = keys.sort((a, b) => (entries[b]?.at ?? 0) - (entries[a]?.at ?? 0)).slice(0, limit);
  return Object.fromEntries(kept.map((k) => [k, entries[k]!]));
}
