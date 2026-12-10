import type { SwapProfile } from './engine';

/** Reviewed comparison pool for the owner's scanned Nature Valley recipe. */
export const IRISH_PROTEIN_ORIGINAL = '8410076610355';
export const IRISH_PROTEIN_CANDIDATES = [
  '5391528850006', '5391528850020', '5391528850143', '5391528850136', '5391528850839',
  '2000000000046', '2000000000015', '2000000000039', '2000000000022',
  '0781005099663', '0299001000140',
] as const;

/** Owner-selected snack comparisons, not equivalent protein replacements. */
export const REVIEWED_MODERATE_PROTEIN = new Set(['0781005099663', '0299001000140']);

/** Higher overall score is not a claim of lower sugar. Preserve protein purpose. */
export function qualifiesIrishProteinSwap(original: SwapProfile, candidate: SwapProfile, barcode = ''): boolean {
  return !candidate.nonFood && !original.nonFood
    && candidate.score >= original.score + 8
    && original.protein !== null && candidate.protein !== null
    && (candidate.protein >= original.protein * 0.8
      || (REVIEWED_MODERATE_PROTEIN.has(barcode) && candidate.protein >= 16))
    && (original.calories === null || candidate.calories === null || candidate.calories >= original.calories * 0.5);
}

/** Alternate makers so one range cannot occupy all the visible slots. */
export function diverseProteinSwaps<T extends { brand: string | null }>(ranked: T[]): T[] {
  const groups = new Map<string, T[]>();
  for (const candidate of ranked) {
    const brand = (candidate.brand ?? '').toLowerCase().trim();
    const group = groups.get(brand) ?? [];
    group.push(candidate);
    groups.set(brand, group);
  }
  const result: T[] = [];
  for (let index = 0; result.length < ranked.length; index++) {
    for (const group of groups.values()) {
      const candidate = group[index];
      if (candidate) result.push(candidate);
    }
  }
  return result;
}
