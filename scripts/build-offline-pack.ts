/**
 * Builds an Offline Scanning pack: products from the open databases only, scored by the same code as
 * the product page. Labels collected from shops or found by web search are left out, since Sláinte
 * holds no licence to hand them on.
 *
 * Test pack (admins only): bun scripts/build-offline-pack.ts 500
 * Full pack, saved as a test until someone makes it live: bun scripts/build-offline-pack.ts all
 * A pack reaches members only when its row in offline_packs is set to 'live'. Do that only once Open
 * Food Facts has confirmed in writing that Sláinte's scores can go in it.
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "@/services/products/productRow";
import { toPhoneProduct } from "@/services/products/phoneProduct.server";
import { isPetFood } from "@/services/products/petFood";
import { PACK_HEADER } from "../expo/lib/offline-pack-rule";

const OPEN = ["open_food_facts", "open_beauty_facts", "open_products_facts"];
const wanted = process.argv[2] === "all" ? Infinity : Number(process.argv[2]);
if (!(wanted > 0)) throw new Error("Say how many products, or all");

const db = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!, { auth: { persistSession: false } });
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

const lines: string[] = [];
let last = "";
while (lines.length < wanted) {
  // A test pack is drawn from Irish products, so it holds packs that are in the house.
  let page = db.from("recommendation_products").select("barcode").gt("barcode", last).not("slainte_score", "is", null).order("barcode").limit(300);
  if (wanted !== Infinity) page = page.eq("irish_available", true);
  const { data, error } = await page;
  if (error) throw error;
  if (data.length === 0) break;
  last = data[data.length - 1]!.barcode;
  const codes = data.map((r) => r.barcode).filter((b) => /^\d{8,14}$/.test(b));
  const rows = await db.from("products").select(PRODUCT_COLUMNS).in("barcode", codes).in("source", OPEN).order("barcode");
  if (rows.error) throw rows.error;
  for (const raw of rows.data as unknown as ProductRow[]) {
    const product = rowToProduct(raw);
    if (isPetFood(product)) continue;
    const phone = toPhoneProduct(product);
    const name = clean(phone.name);
    if (phone.score === null || !name || lines.length >= wanted) continue;
    lines.push([product.barcode, phone.score, name, clean(phone.brand ?? "")].join("\t"));
  }
}

const body = `${[PACK_HEADER, ...lines].join("\n")}\n`;
const sha256 = createHash("sha256").update(body).digest("hex");
const newest = await db.from("offline_packs").select("version").order("version", { ascending: false }).limit(1).maybeSingle();
if (newest.error) throw newest.error;
const version = (newest.data?.version ?? 0) + 1;
const path = `pack-${version}.txt`;
const put = await db.storage.from("offline-packs").upload(path, body, { contentType: "text/plain; charset=utf-8" });
if (put.error) throw put.error;
const row = await db.from("offline_packs").insert({ version, status: "test", item_count: lines.length, bytes: Buffer.byteLength(body), sha256, path });
if (row.error) throw row.error;
console.log(`pack ${version}: ${lines.length} products, ${Buffer.byteLength(body)} bytes, saved as a test`);
