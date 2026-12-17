/**
 * Owner-reviewed King of Kefir water kefirs. The five labels compute to the
 * same score, so the owner asked for a small spread. The order follows each
 * label: no stevia and the shortest list first, then the lowest declared fat,
 * then the lowest declared salt. Scoped by barcode and applied as the final
 * score, so other water kefirs keep their computed score.
 */
export const REVIEWED_WATER_KEFIR_SCORES: Record<string, number> = {
  "5391538610096": 89, // Hopped Culture: six ingredients, no stevia
  "5391538610300": 88, // Hibiscus & Rose: 0.02 g fat, no spice blend
  "5391538610072": 87, // Cucumber, Mint & Thyme: 0.1 g fat
  "5391538610065": 86, // Lemongrass & Ginger: 0.2 g fat, no declared salt
  "5391538610089": 85, // Chilli & Ginger: 0.2 g fat, highest declared salt
};

export function reviewedWaterKefirScore(barcode: string, score: number): number {
  return REVIEWED_WATER_KEFIR_SCORES[barcode] ?? score;
}
