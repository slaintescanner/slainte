import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
import { calculateFoodScore } from "@/services/score/foodScore";
import { buildNutrientPanel } from "@/services/score/nutrientPanel";
const p = await lookupProduct(process.argv[2]!);
if (!p) throw new Error("nf");
const r = calculateFoodScore(p);
const panel = buildNutrientPanel(p, r);
console.log(JSON.stringify({ name: p.name, brand: p.brand, img: p.imageUrl, score: r.score, band: r.band,
  additives: r.additives.map(a => ({ n: a.normalizedName, c: a.concern, fc: a.functionalClass, x: a.explanation, st: a.euFoodStatus, rn: a.regulatoryNote, f: a.flags })),
  positives: panel.positives, negatives: panel.negatives }, null, 1));
