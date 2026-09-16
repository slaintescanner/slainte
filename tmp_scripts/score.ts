import { calculateFoodScore } from "@/services/score/foodScore";
import { productOneLiner } from "@/services/score/oneLiner";
import { buildNutrientPanel } from "@/services/score/nutrientPanel";
const codes = ["5070000339016","5070000339023","5070000339030","0781005099656"];
const url = process.env["SUPABASE_URL"]!; const key = process.env["SUPABASE_SERVICE_ROLE_KEY"]!;
for (const c of codes) {
  const r = await fetch(`${url}/rest/v1/products?barcode=eq.${c}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  const [row] = await r.json() as any[];
  const product = { id: row.barcode, barcode: row.barcode, name: row.name, brand: row.brand ?? undefined, category: row.category ?? undefined, ingredientsText: row.ingredients_text ?? undefined, imageUrl: row.image_url ?? undefined, additives: row.additives ?? [], nutriments: row.nutriments ?? {}, organic: false, source: row.source };
  const scored = calculateFoodScore(product as any);
  let panel: any = undefined;
  try { panel = buildNutrientPanel(product as any, scored as any); } catch {}
  console.log(c, row.name, "=>", scored.score, scored.band, "|", productOneLiner(product as any, scored as any, panel));
}
