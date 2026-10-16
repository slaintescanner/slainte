/** Read-only full-catalogue audit. Input is a JSON array exported with Cloud read tools. */
import { readFileSync, writeFileSync } from "node:fs";
import { rowToProduct, type ProductRow } from "../src/services/products/productRow";
import { isPetFood } from "../src/services/products/petFood";
import { isMedicineProduct } from "../src/services/score/medicine";
import { calculateFoodScore, meetsFoodMinimumData } from "../src/services/score/foodScore";
import { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } from "../src/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "../src/services/score/supplementScore";

const input = process.argv[2];
if (!input) throw new Error("Provide the exported product JSON file.");
const rows: ProductRow[] = JSON.parse(readFileSync(input, "utf8"));
const summary = { total: rows.length, uniqueBarcodes: new Set(rows.map(r => r.barcode)).size, scorable: 0, food: 0, cosmetics: 0, supplements: 0, unscored: 0, medicines: 0, petFood: 0, withPhoto: 0, missingIngredients: 0, nutritionWarnings: 0, invalidBarcodeFormat: 0, barcodeOnlyNames: 0, scoringErrors: 0 };
const bands: Record<string, number> = {};
const flagged: { barcode: string; name: string; reason: string }[] = [];
const examples: { barcode: string; name: string; score: number; band: string }[] = [];
for (const row of rows) {
  const p = rowToProduct(row);
  if (p.imageUrl) summary.withPhoto++;
  if (!p.ingredientsText?.trim()) summary.missingIngredients++;
  if (!/^\d{8,14}$/.test(p.barcode) || /^0+$/.test(p.barcode)) summary.invalidBarcodeFormat++;
  if (p.name.trim() === p.barcode) summary.barcodeOnlyNames++;
  if (p.dataWarnings?.length) { summary.nutritionWarnings++; flagged.push({ barcode: p.barcode, name: p.name, reason: p.dataWarnings.join("; ") }); }
  if (isPetFood(p)) { summary.petFood++; summary.unscored++; flagged.push({ barcode: p.barcode, name: p.name, reason: "pet food signal" }); continue; }
  if (isMedicineProduct(p)) { summary.medicines++; summary.unscored++; continue; }
  try {
    let kind: "food" | "cosmetics" | "supplements" = "food";
    let result;
    if (isHouseholdProduct(p) || isCosmeticProduct(p)) { kind = "cosmetics"; result = calculateCosmeticScore(p); }
    else if (isSupplementProduct(p)) { kind = "supplements"; result = calculateSupplementScore(p); }
    else if (meetsFoodMinimumData(p)) result = calculateFoodScore(p);
    if (!result) { summary.unscored++; continue; }
    if (!Number.isFinite(result.score) || result.score < 0 || result.score > 100) throw new Error("Score outside 0 to 100");
    summary.scorable++; summary[kind]++; bands[result.band] = (bands[result.band] ?? 0) + 1;
    if (examples.length < 12 && /^(50|539)/.test(p.barcode) && p.imageUrl && !p.dataWarnings?.length) examples.push({ barcode: p.barcode, name: p.name, score: result.score, band: result.band });
  } catch (error) { summary.scoringErrors++; summary.unscored++; flagged.push({ barcode: p.barcode, name: p.name, reason: String(error) }); }
}
const report = { checkedAt: new Date().toISOString(), summary, bands, examples, limitations: ["Scorable means the existing engine accepts the data, not that each label was independently verified.", "Distinct barcodes can represent different pack sizes; matching names are not automatically deleted."] };
const output = process.argv[3] ?? "/tmp/catalogue-audit/report.json";
writeFileSync(output, JSON.stringify(report, null, 2));
writeFileSync("/tmp/catalogue-audit/flagged.json", JSON.stringify(flagged, null, 2));
console.log(JSON.stringify(report, null, 2));