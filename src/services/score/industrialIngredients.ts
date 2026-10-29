/**
 * Industrial ingredients written in plain English rather than as E numbers.
 * A label that says "palm oil, modified starch, guar gum" is as processed as
 * one that says "E412", so these count inside the 30% ingredient bucket.
 * Each entry is counted once per label, however often it appears.
 */
export interface IndustrialIngredient {
  key: string;
  label: string;
  pattern: RegExp;
  penalty: number;
}

export const INDUSTRIAL_INGREDIENTS: IndustrialIngredient[] = [
  { key: "palm", label: "Palm oil or palm fat", pattern: /\bpalm(?:\s*kernel)?\s*(?:oil|fat)\b|\bpalm\b(?=[^,]*\boil)/i, penalty: 14 },
  { key: "hydrogenated", label: "Hydrogenated fat", pattern: /\bhydrogenated\b/i, penalty: 20 },
  { key: "seedOil", label: "Refined seed oil", pattern: /\b(rapeseed|sunflower|vegetable|soya?bean|soy|corn|maize|cottonseed)\s*oils?\b/i, penalty: 8 },
  { key: "modifiedStarch", label: "Modified starch", pattern: /\bmodified\s+(?:\w+\s+)?starch\b/i, penalty: 10 },
  { key: "starch", label: "Added starch", pattern: /\bstarch\b|\bcornflour\b/i, penalty: 4 },
  { key: "dextrin", label: "Dextrin or maltodextrin", pattern: /\b(malto)?dextrins?\b/i, penalty: 8 },
  { key: "syrup", label: "Glucose or fructose syrup", pattern: /\b(glucose|fructose|glucose-fructose|invert(?:ed)?\s*sugar|corn)\s*syrup\b/i, penalty: 10 },
  { key: "dextrose", label: "Dextrose", pattern: /\bdextrose\b/i, penalty: 5 },
  { key: "gum", label: "Gums and binders", pattern: /\b(guar|xanthan|acacia|gellan|locust\s*bean|carob\s*bean|tara)\s*gum\b|\bthickeners?\b|\bstabilis[ez]rs?\b|\bcarrageenan\b/i, penalty: 6 },
  { key: "emulsifier", label: "Emulsifiers", pattern: /\bemulsifiers?\b|\b(soya?|sunflower)\s*lecithin\b|\bmono-?\s*and\s*di-?glycerides\b/i, penalty: 5 },
  { key: "isolate", label: "Protein isolates", pattern: /\b(soya?|pea|whey|milk)\s*protein\s*isolates?\b|\bhydroly[sz]ed\b/i, penalty: 5 },
  { key: "flavouring", label: "Flavourings", pattern: /\bflavou?rings?\b/i, penalty: 4 },
  { key: "yeastExtract", label: "Yeast extract", pattern: /\byeast\s*extracts?\b/i, penalty: 4 },
  { key: "raising", label: "Raising agents", pattern: /\braising\s*agents?\b/i, penalty: 3 },
];

/** Industrial ingredients found on a label, each counted once. */
export function industrialIngredientsIn(text: string | undefined): IndustrialIngredient[] {
  if (!text) return [];
  const plain = text.replace(/\bmodified\s+(?:\w+\s+)?starch\b/gi, "");
  return INDUSTRIAL_INGREDIENTS.filter((item) =>
    item.pattern.test(item.key === "starch" ? plain : text),
  );
}

/** Total deduction for the ingredient bucket, bounded so one label cannot hit zero. */
export function industrialPenalty(found: IndustrialIngredient[]): number {
  return Math.min(45, found.reduce((sum, item) => sum + item.penalty, 0));
}

/**
 * Highest score a label can reach for how many industrial ingredients it uses.
 * One sliding ceiling replaces separate per-category caps: Excellent needs a
 * clean label, and a heavily engineered recipe cannot be presented as Good.
 */
export function industrialCeiling(count: number): number {
  if (count >= 5) return 49;
  if (count >= 3) return 64;
  if (count >= 1) return 74;
  return 100;
}

/** Bars of any kind never reach Excellent. */
export const BAR_MAX = 74;
