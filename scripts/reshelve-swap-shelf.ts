/**
 * Re-runnable: after a swap shelf rule changes, re-sorts the listed products and refreshes or
 * removes their swap profile. Product rows and their scores are not touched.
 * lovable supabase query "select rp.barcode from recommendation_products rp join recommendation_categories c on c.id = rp.subcategory_id where c.slug = 'cheese'" > /tmp/barcodes.json
 * Run: bun scripts/reshelve-swap-shelf.ts /tmp/barcodes.json [--only=crisps,bread] [--write]
 */
import { createClient } from "@supabase/supabase-js";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "@/services/products/productRow";
import { categorise, isIrishOrUk, profileOf, type SwapCategory } from "@/services/recommend/engine";

const write = process.argv.includes("--write");
const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
const only = onlyArg ? new Set(onlyArg.slice(7).split(",")) : null;
const listFile = process.argv.find((arg) => arg.endsWith(".json"));
if (!listFile) throw new Error("Pass the barcode list file, e.g. /tmp/barcodes.json");
const listed = (JSON.parse(await Bun.file(listFile).text()) as { barcode: string }[]).map((row) => row.barcode);

const db = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!, { auth: { persistSession: false } });
const { data: cats, error: catErr } = await db
  .from("recommendation_categories")
  .select("id, slug, name, parent_id, purpose, match_keyword, exclude_keyword, is_active");
if (catErr) throw catErr;
const byId = new Map(cats!.map((c) => [c.id, c]));
const categories: SwapCategory[] = cats!
  .filter((c) => c.parent_id && c.is_active)
  .map((c) => ({
    id: c.id, slug: c.slug, name: c.name, root: byId.get(c.parent_id!)!.slug,
    purpose: byId.get(c.parent_id!)!.purpose ?? c.purpose, keywords: c.match_keyword ?? [], excludes: c.exclude_keyword ?? [],
  }));

const moved = new Map<string, number>();
const samples: string[] = [];
let seen = 0, same = 0, dropped = 0;
for (let at = 0; at < listed.length; at += 200) {
  const chunk = listed.slice(at, at + 200);
  const [{ data, error }, { data: stored, error: storedErr }] = await Promise.all([
    db.from("products").select(PRODUCT_COLUMNS).in("barcode", chunk),
    db.from("recommendation_products").select("barcode, subcategory_id, category_confidence").in("barcode", chunk),
  ]);
  if (error) throw error;
  if (storedErr) throw storedErr;
  const now = new Map((stored ?? []).map((row) => [row.barcode, row]));
  const rows = [];
  const gone: string[] = [];
  for (const raw of (data ?? []) as unknown as ProductRow[]) {
    seen++;
    const product = rowToProduct(raw);
    const had = now.get(product.barcode);
    if (!had) continue;
    const found = product.brand && product.ingredientsText && product.ingredientsText.length >= 8 ? categorise(product, categories) : null;
    // With --only, a product moves only onto a named shelf; any other new match loses its profile.
    const match = found && only && found.category.id !== had.subcategory_id && !only.has(found.category.slug) ? null : found;
    const profile = match ? profileOf(product) : null;
    if (match && profile && match.category.id === had.subcategory_id && match.confidence === had.category_confidence) { same++; continue; }
    const to = match && profile ? match.category.slug : "(no shelf)";
    moved.set(to, (moved.get(to) ?? 0) + 1);
    if (samples.length < 60) samples.push(`${product.name} [${product.brand}] -> ${to}`);
    if (!match || !profile) { gone.push(product.barcode); continue; }
    rows.push({
      barcode: product.barcode,
      product_name: product.name,
      brand: product.brand,
      image_url: product.imageUrl ?? null,
      category_id: byId.get(match.category.id)?.parent_id ?? null,
      subcategory_id: match.category.id,
      category_confidence: match.confidence,
      irish_available: isIrishOrUk(product.barcode),
      availability_status: "unknown",
      slainte_score: profile.score,
      slainte_band: profile.band,
      nutrition_profile: profile,
      ingredient_profile: { ingredientCount: profile.ingredientCount, additiveCount: profile.additiveCount, sweetenerCount: profile.sweetenerCount },
      protein: profile.protein, sugar: profile.sugar, fibre: profile.fibre, saturated_fat: profile.saturatedFat,
      salt: profile.salt, calories: profile.calories,
      ingredient_count: profile.ingredientCount, additive_count: profile.additiveCount,
      artificial_sweetener_count: profile.sweetenerCount,
      data_source: (raw as { source?: string | null }).source,
      data_confidence: match.confidence === "high" ? "high_confidence" : "medium_confidence",
      needs_verification: false,
    });
  }
  if (!write) continue;
  if (rows.length) {
    const { error: upErr } = await db.from("recommendation_products").upsert(rows, { onConflict: "barcode" });
    if (upErr) throw upErr;
  }
  if (gone.length) {
    const { error: delErr, count } = await db.from("recommendation_products").delete({ count: "exact" }).in("barcode", gone);
    if (delErr) throw delErr;
    dropped += count ?? 0;
  }
}
console.log({ seen, same, dropped, write, moved: Object.fromEntries([...moved].sort((x, y) => y[1] - x[1])) });
console.log(samples.join(" | "));
