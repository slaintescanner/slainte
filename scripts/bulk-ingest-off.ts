/**
 * Bulk import of complete Ireland/UK products from Open Food Facts into the
 * products cache. Reuses mapOffProduct so categories match live scans.
 * Never overwrites: ON CONFLICT (barcode) DO NOTHING. Usage:
 *   bun scripts/bulk-ingest-off.ts <target> <country,...>
 */
import { mapOffProduct } from "../src/services/products/openFoodFactsAdapter";
import { spawnSync } from "node:child_process";

const TARGET = Number(process.argv[2] ?? 10000);
const COUNTRIES = (process.argv[3] ?? "ireland,united-kingdom").split(",");
const UA = "Slainte/1.0 (https://tryslainte.com; dylanofarrellmedia1@gmail.com)";
const FIELDS =
  "code,product_name,product_name_en,generic_name,generic_name_en,brands,image_front_url,image_url,selected_images,categories_tags,ingredients_text,ingredients_text_en,additives_tags,nova_group,nutriments,labels_tags";

function psql(sql: string): string {
  const r = spawnSync("psql", ["-At", "-v", "ON_ERROR_STOP=1"], { input: sql, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout;
}
const q = (v: unknown) => (v == null ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);

const existing = new Set(psql("select barcode from products").split("\n").filter(Boolean));
console.log("existing", existing.size);
let added = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

for (const country of COUNTRIES) {
  for (let page = 1; added < TARGET; page++) {
    const url = `https://world.openfoodfacts.org/api/v2/search?countries_tags_en=${country}&states_tags=en:ingredients-completed,en:nutrition-facts-completed,en:product-name-completed,en:brands-completed&fields=${FIELDS}&page_size=100&page=${page}&sort_by=unique_scans_n`;
    let json: { products?: Record<string, unknown>[] } | null = null;
    for (let attempt = 0; attempt < 4 && !json; attempt++) {
      try {
        const res = await fetch(url, { headers: { "User-Agent": UA } });
        if (res.ok) json = await res.json();
        else await sleep(20000);
      } catch {
        await sleep(20000);
      }
    }
    const items = json?.products ?? [];
    if (!items.length) break;
    const rows: string[] = [];
    for (const raw of items) {
      const code = String(raw["code"] ?? "").replace(/\D/g, "");
      if (code.length < 8 || code.length > 14 || existing.has(code)) continue;
      const p = mapOffProduct(code, raw);
      if (!p || !p.brand || !p.ingredientsText || p.ingredientsText.length < 10) continue;
      const n = p.nutriments;
      if ([n.energyKcal100g, n.sugars100g, n.saturatedFat100g, n.salt100g, n.protein100g].some((v) => v == null)) continue;
      if (/[\u0400-\u04FF\u0600-\u06FF\u4E00-\u9FFF]/.test(p.name)) continue;
      existing.add(code);
      const nutriments = Object.fromEntries(Object.entries(n).filter(([, v]) => v !== undefined));
      const adds = `ARRAY[${p.additives.map(q).join(",")}]::text[]`;
      rows.push(
        `(${q(code)},${q(p.name)},${q(p.brand)},${q(p.imageUrl)},${q(p.category)},${q(p.ingredientsText)},${q(JSON.stringify(nutriments))}::jsonb,${adds},${p.novaGroup ?? "NULL"},'open_food_facts')`,
      );
    }
    if (rows.length) {
      const out = psql(
        `insert into products (barcode,name,brand,image_url,category,ingredients_text,nutriments,additives,nova_group,source) values ${rows.join(",")} on conflict (barcode) do nothing returning 1;`,
      );
      added += out.split("\n").filter(Boolean).length;
    }
    console.log(country, "page", page, "added total", added);
    await sleep(6500);
  }
}
console.log("DONE added", added);
