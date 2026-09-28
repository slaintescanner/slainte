import { createClient } from "@supabase/supabase-js";
import { findSwaps } from "@/services/recommend/swaps.server";
const db = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!, { auth: { persistSession: false } });
const names = process.argv.slice(2);
for (const q of names) {
  const { data } = await db.from("recommendation_products").select("barcode, product_name, slainte_score").ilike("product_name", `%${q}%`).lt("slainte_score", 50).limit(1);
  const o = data?.[0]; if (!o) { console.log(q, "none"); continue; }
  const r = await findSwaps(db, o.barcode);
  console.log(`\n${o.product_name} (${o.slainte_score}) → shelf ${r.shelf}, ${r.swaps.length}`);
  for (const s of r.swaps.slice(0, 3)) console.log(`   ${s.score} ${s.name} [${s.brand}] :: ${s.reasons.join("; ")}`);
}
