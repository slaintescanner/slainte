/**
 * Deterministic barcode handling. Barcodes are always strings so leading
 * zeroes survive, and an invalid code is never turned into a guess.
 */

export interface BarcodeResult {
  /** Exactly what the scanner or the user gave us, kept for debugging. */
  original: string;
  /** Digits only, whitespace and separators removed. */
  canonical: string;
  valid: boolean;
  /** GTIN 8, 12, 13 or 14 when the length is a known one. */
  gtinLength: number | null;
  checkDigitValid: boolean | null;
}

const GTIN_LENGTHS = [8, 12, 13, 14];

/** Standard GTIN mod 10 check digit. */
export function isCheckDigitValid(code: string): boolean {
  if (!/^\d+$/.test(code)) return false;
  const digits = code.split("").map(Number);
  const check = digits.pop()!;
  let sum = 0;
  // Weights alternate 3 and 1 from the rightmost body digit leftwards.
  for (let i = digits.length - 1, weight = 3; i >= 0; i -= 1, weight = weight === 3 ? 1 : 3) {
    sum += digits[i]! * weight;
  }
  return (10 - (sum % 10)) % 10 === check;
}

export function normalizeBarcodeStrict(value: string): BarcodeResult {
  const original = value ?? "";
  const canonical = original.trim().replace(/[\s\-_.]/g, "").replace(/\D/g, "");
  const gtinLength = GTIN_LENGTHS.includes(canonical.length) ? canonical.length : null;
  const checkDigitValid = gtinLength ? isCheckDigitValid(canonical) : null;

  // We accept any 6 to 14 digit code so in-store and short codes still scan,
  // but we record whether it is a proper GTIN so confidence can reflect it.
  const valid = canonical.length >= 6 && canonical.length <= 14;

  return { original, canonical, valid, gtinLength, checkDigitValid };
}

/**
 * Documented GTIN representations of the same product: GTIN 12 and GTIN 13
 * differ by a leading zero, GTIN 8 is zero padded to 13.
 */
export function gtinVariants(canonical: string): string[] {
  const variants = new Set<string>([canonical]);
  if (canonical.length === 12) variants.add(`0${canonical}`);
  if (canonical.length === 13 && canonical.startsWith("0")) variants.add(canonical.slice(1));
  if (canonical.length === 14 && canonical.startsWith("0")) variants.add(canonical.slice(1));
  if (canonical.length === 8) variants.add(canonical.padStart(13, "0"));
  return [...variants];
}
