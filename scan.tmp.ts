import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
import { calculateCosmeticScore, isCosmeticProduct } from "@/services/score/cosmeticScore";

const code = process.argv[2]!;
const r = await lookupProduct(code);
if (!r.found) { console.log("not found", r); process.exit(0); }
const p = r.product;
console.log(p.name, "|", p.brand, "|", p.source, "| cosmetic:", isCosmeticProduct(p));
console.log("image:", p.imageUrl);
const s = calculateCosmeticScore(p);
console.log(s?.score, s?.band, s?.confidence, s?.counts, s?.reasons);
for (const i of s?.ingredients ?? []) console.log(" -", i.concern, i.known ? "" : "(unrated)", i.displayName);
