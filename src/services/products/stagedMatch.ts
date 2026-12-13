/**
 * Matches what the front photo of a pack says against verified products that
 * are waiting for their barcode. Browser-safe and pure so it can be tested.
 */

export interface StagedCandidate {
  id: string;
  brand: string;
  productName: string;
}

const GENERIC = new Set([
  "the", "and", "with", "protein", "ball", "balls", "bar", "bars", "bite", "bites",
  "snack", "snacks", "pack", "single", "g", "x",
]);

export function matchTokens(text: string | null | undefined): string[] {
  return (text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/['’]/g, "")
    .replace(/\b(\d+(?:\.\d+)?)\s*(millilitres?|milliliters?|ml|litres?|liters?|l|grams?|g)\b/g, (_match, amount: string, unit: string) => {
      const value = Number(amount);
      if (unit === "l" || unit.startsWith("lit")) return `${value * 1000}ml`;
      return `${value}${unit === "g" || unit.startsWith("gram") ? "g" : "ml"}`;
    })
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 0 && !/^\d+$/.test(t))
    .map((t) => (t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t));
}

/**
 * Returns the one staged product whose brand and every distinctive name word
 * appear on the pack front. Anything ambiguous returns null, so a wrong label
 * is never attached to a barcode.
 */
export function findStagedMatch<T extends StagedCandidate>(
  read: { brand?: string | undefined; productName: string; sizeText?: string | undefined },
  candidates: T[],
): T | null {
  const seen = new Set(matchTokens(`${read.brand ?? ""} ${read.productName} ${read.sizeText ?? ""}`));
  const hits = candidates.filter((c) => {
    const brand = matchTokens(c.brand);
    const words = matchTokens(c.productName).filter((t) => !GENERIC.has(t) && !brand.includes(t));
    return brand.length > 0 && words.length > 0 && [...brand, ...words].every((t) => seen.has(t));
  });
  return hits.length === 1 ? hits[0]! : null;
}

/** Check pages without retaining the catalogue; ambiguity on any page rejects the match. */
export async function findPagedStagedMatch<T extends StagedCandidate>(
  read: { brand?: string | undefined; productName: string; sizeText?: string | undefined },
  fetchPage: (offset: number, limit: number) => Promise<T[] | null>,
  pageSize = 500,
): Promise<T | null> {
  let match: T | null = null;
  for (let offset = 0; ; offset += pageSize) {
    const rows = await fetchPage(offset, pageSize);
    if (!rows) return null;
    for (const candidate of rows) {
      if (!findStagedMatch(read, [candidate])) continue;
      if (match) return null;
      match = candidate;
    }
    if (rows.length < pageSize) return match;
  }
}
