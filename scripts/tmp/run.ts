import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
import { calculateFoodScore } from "@/services/score/foodScore";
import { buildNutrientPanel } from "@/services/score/nutrientPanel";

const codes = process.argv.slice(2);
for (const code of codes) {
  try {
    const p = await lookupProduct(code);
    if (!p) { console.log(code, "NOT FOUND"); continue; }
    const r = calculateFoodScore(p);
    const panel = buildNutrientPanel(p, r);
    const flagged = r.additives.filter((a) => a.concern !== "none");
    console.log(JSON.stringify({
      code, name: p.name, brand: p.brand, score: r.score, band: r.band,
      img: p.imageUrl?.slice(0,80),
      additives: r.additives.map(a => `${a.normalizedName}[${a.concern}]`),
      flagged: flagged.length,
      pos: panel.positives.map(x => `${x.label} ${x.value} ${x.verdict}`),
      neg: panel.negatives.map(x => `${x.label} ${x.value} ${x.verdict} (${x.concern}) ${x.daily ?? ''}`),
    }, null, 1));
  } catch (e) { console.log(code, "ERR", (e as Error).message); }
  await new Promise(r => setTimeout(r, 900));
}
