/** Import-only validation. Retains raw checkpoints and never invents nutrients or barcodes. */
export function cleanRetailerIngredients(text: string): string {
  return text.split(/\s+(?:Country(?:\s+Country)?\s+of Origin|Provenance Statement|Company Address|Company Name|Return To|As we are always looking|Please (?:check|see) back of pack)/i)[0]?.trim() ?? "";
}

export function invalidRetailerPanel(n: Record<string, number>, headers: string[]): boolean {
  if (!/100\s*(?:g|ml)/i.test(headers.join(" "))) return true;
  if (Object.values(n).some(v => !Number.isFinite(v) || v < 0)) return true;
  for (const key of ["fat_100g", "saturated-fat_100g", "carbohydrates_100g", "sugars_100g", "proteins_100g", "fiber_100g", "salt_100g"]) {
    if ((n[key] ?? 0) > 100) return true;
  }
  if ((n["saturated-fat_100g"] ?? 0) > (n["fat_100g"] ?? Infinity)) return true;
  if ((n["sugars_100g"] ?? 0) > (n["carbohydrates_100g"] ?? Infinity)) return true;
  const kcal = n["energy-kcal_100g"];
  const minimumEnergy = (n["fat_100g"] ?? 0) * 8 + ((n["sugars_100g"] ?? 0) + (n["proteins_100g"] ?? 0)) * 3.5;
  return kcal !== undefined && (kcal > 900 || minimumEnergy > kcal + 15);
}