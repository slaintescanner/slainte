/**
 * Bulk import of complete Ireland/UK products from an Open Food Facts export
 * (pre-filtered to JSONL with duckdb) into the products cache. Reuses
 * mapOffProduct so categories match live scans. Never overwrites existing rows:
 * ON CONFLICT (barcode) DO NOTHING. Usage:
 *   bun scripts/bulk-ingest-off.ts <file.jsonl> <target>
 */
import { mapOffProduct } from "../src/services/products/openFoodFactsAdapter";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const FILE = process.argv[2] ?? "/tmp/ieuk.jsonl";
const TARGET = Number(process.argv[3] ?? 10000);

function psql(sql: string): string {
  const r = spawnSync("psql", ["-At", "-v", "ON_ERROR_STOP=1"], { input: sql, encoding: "utf8", maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout;
}
const q = (v: unknown) => (v == null ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const tags = (v: unknown) => (typeof v === "string" && v ? v.split(",").map((t) => t.trim()).filter(Boolean) : []);
const num = (v: unknown) => (v == null || v === "" ? undefined : Number(v));

const existing = new Set(psql("select barcode from products").split("\n").filter(Boolean));
console.log("existing", existing.size);
const names = new Set<string>(psql("select lower(coalesce(brand,'')) || '|' || lower(name) from products").split("\n").filter(Boolean));
let added = 0;
let batch: string[] = [];

function flush() {
  if (!batch.length) return;
  const out = psql(
    `insert into products (barcode,name,brand,image_url,category,ingredients_text,nutriments,additives,nova_group,source) values ${batch.join(",")} on conflict (barcode) do nothing returning 1;`,
  );
  added += out.split("\n").filter(Boolean).length;
  batch = [];
  console.log("added", added);
}

for (const line of readFileSync(FILE, "utf8").split("\n")) {
  if (added + batch.length >= TARGET) break;
  if (!line.trim()) continue;
  const r = JSON.parse(line) as Record<string, string | null>;
  const code = String(r.code ?? "").replace(/\D/g, "");
  if (code.length < 8 || code.length > 14 || existing.has(code)) continue;
  const vals = [r.kcal, r.sug, r.sat, r.salt, r.pro].map(num);
  if (vals.some((v) => v === undefined || !Number.isFinite(v) || v! < 0)) continue;
  if (num(r.kcal)! > 900 || num(r.sug)! > 100 || num(r.sat)! > 100 || num(r.salt)! > 100 || num(r.pro)! > 100) continue;
  const raw: Record<string, unknown> = {
    code,
    product_name: r.product_name,
    brands: r.brands,
    categories_tags: tags(r.categories_tags),
    ingredients_text: r.ingredients_text,
    additives_tags: tags(r.additives_tags),
    labels_tags: tags(r.labels_tags),
    nova_group: num(r.nova_group),
    image_front_url: r.image_url,
    nutriments: {
      "energy-kcal_100g": num(r.kcal),
      sugars_100g: num(r.sug),
      "saturated-fat_100g": num(r.sat),
      salt_100g: num(r.salt),
      fiber_100g: num(r.fib),
      proteins_100g: num(r.pro),
      fat_100g: num(r.fat),
      "fruits-vegetables-legumes-estimate-from-ingredients_100g": num(r.fvp),
    },
  };
  const p = mapOffProduct(code, raw);
  if (!p || !p.brand || !p.ingredientsText) continue;
  if (/[\u0400-\u04FF\u0600-\u06FF\u4E00-\u9FFF]/.test(p.name)) continue;
  // Same name + brand under a second barcode is usually a duplicate listing.
  const key = `${p.brand.toLowerCase()}|${p.name.toLowerCase()}`;
  if (names.has(key)) continue;
  names.add(key);
  existing.add(code);
  const nutriments = Object.fromEntries(Object.entries(p.nutriments).filter(([, v]) => v !== undefined));
  batch.push(
    `(${q(code)},${q(p.name)},${q(p.brand)},${q(p.imageUrl)},${q(p.category)},${q(p.ingredientsText)},${q(JSON.stringify(nutriments))}::jsonb,ARRAY[${p.additives.map(q).join(",")}]::text[],${p.novaGroup ?? "NULL"},'open_food_facts')`,
  );
  if (batch.length >= 500) flush();
}
flush();
console.log("DONE added", added);
