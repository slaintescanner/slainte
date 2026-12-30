/** Account rows win; keep phone-only scans without repeating the same barcode. */
export function mergeScanHistory<T extends { barcode: string; at: string }>(account: T[], phone: T[]): T[] {
  const known = new Set(account.map((scan) => scan.barcode));
  return [...account, ...phone.filter((scan) => !known.has(scan.barcode))].sort((a, b) => b.at.localeCompare(a.at));
}

/** The account list stops here, so a barcode past the end may still be on it. */
const LIST_LIMIT = 200;

/**
 * Barcodes the account's list used to show and no longer does: they were removed on the website or
 * another phone. A scan still waiting to be sent is never one of them, and neither is anything when
 * the list is full, since an old scan can simply have dropped off its end.
 */
export function removedElsewhere(seen: string[], now: string[], waiting: string[]): string[] {
  if (now.length >= LIST_LIMIT) return [];
  const here = new Set([...now, ...waiting]);
  return seen.filter((barcode) => !here.has(barcode));
}
