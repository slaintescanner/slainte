import { createClient } from "@supabase/supabase-js";
import { calculateFoodScore } from "/dev-server/src/services/score/foodScore";
import { additivesFromIngredients } from "/dev-server/src/services/score/additives";
const sb = createClient(process.env.VITE_SUPABASE_URL!, process.env.VITE_SUPABASE_PUBLISHABLE_KEY!);
const { data, error } = await sb.from("products").select("*").limit(200);
if (error) throw error;
for (const row of data!) {
  const p: any = {
    barcode: row.barcode, name: row.name, brand: row.brand ?? undefined,
    category: row.category ?? undefined, nutriments: row.nutriments ?? {},
    novaGroup: row.nova_group ?? undefined, additives: row.additives ?? [],
    ingredientsText: row.ingredients_text ?? undefined, source: row.source,
  };
  const r = calculateFoodScore(p);
  const extra = additivesFromIngredients(p.ingredientsText).filter((c) => !(p.additives ?? []).some((t: string) => t.toUpperCase().includes(c)));
  console.log(`${String(r.score).padStart(3)} ${r.band.padEnd(9)} nutr=${String(r.nutrition.normalizedScore).padStart(3)} salt=${p.nutriments.salt100g ?? "-"} extraAdditives=${extra.join(",") || "-"} :: ${[p.brand, p.name].filter(Boolean).join(" ")}`);
}
