import { lookupProduct } from "../src/services/products/openFoodFactsAdapter";
import { calculateFoodScore } from "../src/services/score/foodScore";
import { shortProductName } from "../src/services/products/displayName";
const codes = process.argv.slice(2);
for (const c of codes) {
  try {
    const p = await lookupProduct(c);
    if (!p) { console.log(c, "NOT FOUND"); continue; }
    const s = calculateFoodScore(p);
    console.log(c, "|", shortProductName(p as any), "|", s.score, s.band, "| img:", (p as any).imageUrl ?? (p as any).image_url);
  } catch (e) { console.log(c, "ERR", String(e)); }
  await new Promise(r => setTimeout(r, 3000));
}
