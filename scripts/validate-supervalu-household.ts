/** Offline review only: never writes catalogue data or invents a retail barcode. */
import { readFileSync, writeFileSync } from "node:fs";
import { calculateCosmeticScore, isHouseholdProduct, isCosmeticProduct } from "../src/services/score/cosmeticScore";

export interface RetailerCleanerLabel {
  name?: string;
  ingredients?: string;
  error?: string;
  image?: string | null;
  url?: string;
  subcategories?: string[];
}

export function validateHouseholdLabel(id: string, raw: RetailerCleanerLabel) {
  // Only explicit section boundaries are removed; unknown chemical names are never guessed.
  const ingredients = raw.ingredients?.split(/ Country of Origin| UFI:/)[0]?.trim() ?? "";
  const product = {
    id, barcode: "", name: raw.name ?? "", ingredientsText: ingredients, nutriments: {},
    source: "label_verified", category: "household cleaning", additives: [], organic: false,
  };
  const score = calculateCosmeticScore(product);
  let reason: string | null = null;
  if (raw.error) reason = "failed page";
  else if (!ingredients) reason = "no ingredient disclosure";
  else if (/(?:starter kit|mop|broom|tissue|toilet (?:tissue|roll)|kitchen (?:towel|roll)|napkin|bin bag|refuse sack|cloth|sponge|scourer|glove|battery|batteries|light bulb|candle|matches|lighter|firelighter|firelog|coal|charcoal|briquette|soap pads|brillo pads|dryer sheets)/i.test(product.name)) reason = "accessory or material, not liquid/powder cleaner";
  else if (/(?:freepost|riverwalk|digital park|citywest|dublin 24|unilever ireland|springfield drive|leatherhead|wipe and rinse|gym kit|for ingredients information)/i.test(ingredients)) reason = "contaminated retailer text";
  else if (!isHouseholdProduct(product) || !isCosmeticProduct(product)) reason = "not recognised as household cleaner";
  else if (!score) reason = "insufficient ingredient disclosure";
  else if (score.unratedCount) reason = "unresolved or damaged ingredient names";
  return { id, product, score, reason };
}

if (import.meta.main) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) throw new Error("Usage: bun scripts/validate-supervalu-household.ts <detail.json> <output-folder>");
  const detail = JSON.parse(readFileSync(input, "utf8")) as Record<string, RetailerCleanerLabel>;
  const reasons: Record<string, number> = {};
  const accepted = [];
  const rejected = [];
  for (const [id, raw] of Object.entries(detail)) {
    const result = validateHouseholdLabel(id, raw);
    if (result.reason || !result.score) {
      const reason = result.reason ?? "insufficient ingredient disclosure";
      reasons[reason] = (reasons[reason] ?? 0) + 1;
      rejected.push({ id, name: result.product.name, reason });
    } else {
      accepted.push({ ...raw, id, ingredients: result.product.ingredientsText, score: result.score.score, category: result.product.category, ingredientCount: result.score.ingredients.length });
    }
  }
  writeFileSync(`${output}/accepted.json`, JSON.stringify(accepted, null, 1));
  writeFileSync(`${output}/rejected.json`, JSON.stringify(rejected, null, 1));
  console.log({ total: Object.keys(detail).length, accepted: accepted.length, reasons });
}
