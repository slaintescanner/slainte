import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
import { calculateFoodScore } from "@/services/score/foodScore";
const codes = process.argv.slice(2);
for (const code of codes) {
  try {
    const p = await lookupProduct(code);
    if (!p) { continue; }
    const r = calculateFoodScore(p);
    const flagged = r.additives.filter(a => a.concern === "high" || a.concern === "moderate");
    if (flagged.length) {
      console.log(code, r.score, r.band, "|", p.name, "|", p.brand, "| flagged:", flagged.map(a=>`${a.normalizedName}(${a.concern})`).join(", "), "| total additives:", r.additives.length);
    }
  } catch {}
  await new Promise(r => setTimeout(r, 700));
}
console.log("done");
