import { calculateFoodScore } from "@/services/score/foodScore";
import { buildNutrientPanel } from "@/services/score/nutrientPanel";

const codes = process.argv.slice(2);
for (const code of codes) {
  let d: any;
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`, { headers: { "User-Agent": "Slainte/1.0 (dev)" } });
    d = await r.json();
  } catch { console.log(code, "FETCH FAIL"); continue; }
  const p = d?.product;
  if (!p || !p.product_name) { console.log("=== ", code, "NOT FOUND"); await new Promise(r=>setTimeout(r,1200)); continue; }
  const n = p.nutriments ?? {};
  const num = (v: any) => (typeof v === "number" ? v : undefined);
  const product: any = {
    id: code, barcode: code,
    name: p.product_name ?? "", brand: p.brands, imageUrl: p.image_front_url,
    category: (p.categories ?? "").split(",")[0]?.trim() || undefined,
    ingredientsText: p.ingredients_text || undefined,
    additives: p.additives_tags ?? [],
    novaGroup: num(p.nova_group),
    organic: /organic|bio/i.test(p.labels ?? ""),
    source: "Open Food Facts",
    nutriments: {
      energyKcal100g: num(n["energy-kcal_100g"]),
      sugars100g: num(n.sugars_100g),
      saturatedFat100g: num(n["saturated-fat_100g"]),
      salt100g: num(n.salt_100g),
      fibre100g: num(n.fiber_100g),
      protein100g: num(n.proteins_100g),
      fat100g: num(n.fat_100g),
      categoryTags: p.categories_tags ?? [],
      labels: p.labels_tags ?? [],
    },
  };
  const s = calculateFoodScore(product);
  const panel = buildNutrientPanel(product, s);
  console.log("=== ", code, "|", p.product_name, "|", p.brands, "=>", s.score, s.band);
  const chips = (g: any[]) => g.map((r) => `${r.label}:${r.verdict}(${r.concern})`).join(" ; ");
  console.log("  POS", chips(panel.positives));
  console.log("  NEG", chips(panel.negatives));
  console.log("  img", p.image_front_url);
  await new Promise((r) => setTimeout(r, 1200));
}
