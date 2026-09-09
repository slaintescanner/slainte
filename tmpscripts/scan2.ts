import { lookupProduct } from "@/services/products/openFoodFactsAdapter";
import { calculateFoodScore } from "@/services/score/foodScore";
import { shortProductName } from "@/services/products/displayName";
for (const c of process.argv.slice(2)) {
  const p = await lookupProduct(c);
  if (!p) { console.log(c, "NOT FOUND"); continue; }
  const s = calculateFoodScore(p);
  console.log(c, "|", shortProductName(p as any), "|", (p as any).brand, "|", s.score, s.band);
  console.log("   nutr:", JSON.stringify((p as any).nutriments));
  console.log("   additives:", JSON.stringify(s.additives ?? null).slice(0,900));
  await new Promise(r => setTimeout(r, 3000));
}
