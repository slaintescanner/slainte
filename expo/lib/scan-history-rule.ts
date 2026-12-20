/** Account rows win; keep phone-only scans without repeating the same barcode. */
export function mergeScanHistory<T extends { barcode: string; at: string }>(account: T[], phone: T[]): T[] {
  const known = new Set(account.map((scan) => scan.barcode));
  return [...account, ...phone.filter((scan) => !known.has(scan.barcode))].sort((a, b) => b.at.localeCompare(a.at));
}