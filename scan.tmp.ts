import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
import { calculateCosmeticScore, isCosmeticProduct } from "@/services/score/cosmeticScore";
const p = await lookupProduct(process.argv[2]!);
if (!p) { console.log("not found"); process.exit(0); }
console.log(p.name, "|", p.brand, "| cosmetic:", isCosmeticProduct(p));
const s = calculateCosmeticScore(p);
console.log(s?.score, s?.band, s?.confidence, s?.counts, s?.reasons);
for (const i of s?.ingredients ?? []) console.log(" -", i.concern, i.known ? "" : "(unrated)", i.displayName);
