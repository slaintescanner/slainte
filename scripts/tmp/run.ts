import { calculateFoodScore } from "@/services/score/foodScore";
import { buildNutrientPanel } from "@/services/score/nutrientPanel";

const codes = process.argv.slice(2);
for (const code of codes) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json`, { headers: { "User-Agent": "Slainte/1.0 (dev)" } });
  const d: any = await r.json();
  const p = d.product;
  if (!p) { console.log(code, "NOT FOUND"); continue; }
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
      labels: (p.labels_tags ?? []),
    },
  };
  const s = calculateFoodScore(product);
  console.log("=== ", code, p.product_name, "|", p.brands);
  console.log("score", s.score, s.band, "| additives", s.additives.length, "| sweeteners", s.sweetenerCount);
  const panel = buildNutrientPanel(product, s);
  for (const g of ["positives", "negatives"] as const) {
    console.log(g.toUpperCase());
    for (const row of (panel as any)[g]) console.log("  ", row.label, "|", row.value, "|", row.verdict, "|", row.concern, "|", row.daily ?? "");
  }
  console.log("img", p.image_front_url);
  await new Promise((r) => setTimeout(r, 1500));
}
