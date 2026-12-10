import type { ScanRecord } from "./types";

/**
 * Search across the scans someone has saved. Matches on product name and brand
 * only, so a search never reaches outside that person's own history. Every word
 * in the query must start one of the words in that pair, in any order, so
 * "oats" finds "Porridge Oats" without dragging in "Goatsbridge".
 */
export function filterScansByQuery(scans: ScanRecord[], query: string): ScanRecord[] {
  const words = splitWords(query);
  if (words.length === 0) return [];

  return scans.filter((scan) => {
    const tokens = splitWords(`${scan.productName} ${scan.brand ?? ""}`);
    return words.every((word) => tokens.some((token) => token.startsWith(word)));
  });
}

function splitWords(value: string): string[] {
  return value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}
