/**
 * The Offline Scanning product pack, as `scripts/build-offline-pack.ts` writes it: a first line
 * naming the format, then one line per product, "barcode, score, name, brand" with tabs between.
 * It is searched as text, so the phone never builds a list of every product.
 */
export const PACK_HEADER = "slainte-pack\t1";

export interface PackProduct {
  barcode: string;
  name: string;
  brand: string | null;
  score: number;
  band: "Excellent" | "Good" | "Poor" | "Bad";
}

/** The four bands, held equal to the site's thresholds by the test. */
export function packBand(score: number): PackProduct["band"] {
  return score >= 75 ? "Excellent" : score >= 50 ? "Good" : score >= 25 ? "Poor" : "Bad";
}

/** A US pack's 12-digit code is the same product as its 13-digit form with a 0 in front. */
export function sameCodes(barcode: string): string[] {
  const digits = barcode.replace(/\D/g, "");
  if (digits.length === 12) return [digits, `0${digits}`];
  if (digits.length === 13 && digits.startsWith("0")) return [digits, digits.slice(1)];
  return digits ? [digits] : [];
}

export function isPack(text: string): boolean {
  return text.startsWith(`${PACK_HEADER}\n`) && text.endsWith("\n");
}

export function findInPack(text: string, barcode: string): PackProduct | null {
  for (const code of sameCodes(barcode)) {
    const at = text.indexOf(`\n${code}\t`);
    if (at < 0) continue;
    const end = text.indexOf("\n", at + 1);
    const [found, points, name, brand] = text.slice(at + 1, end < 0 ? undefined : end).split("\t");
    const score = Number(points);
    if (!found || !name || !points || !Number.isInteger(score) || score < 0 || score > 100) continue;
    return { barcode: found, name, brand: brand || null, score, band: packBand(score) };
  }
  return null;
}
