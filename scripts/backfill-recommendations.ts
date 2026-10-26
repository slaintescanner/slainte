/**
 * One-off / re-runnable: sorts every stored product onto a swap shelf, scores it
 * with Sláinte's own scoring and saves the comparison profile.
 * Run: bun scripts/backfill-recommendations.ts
 */
import { createClient } from "@supabase/supabase-js";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "@/services/products/productRow";
import { categorise, isIrishOrUk, profileOf, type SwapCategory } from "@/services/recommend/engine";

const db = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!, {
  auth: { persistSession: false },
});

async function loadCategories(): Promise<SwapCategory[]> {
  const { data, error } = await db
    .from("recommendation_categories")
    .select("id, slug, name, parent_id, purpose, match_keyword, exclude_keyword, is_active");
  if (error) throw error;
  const bySlugId = new Map(data!.map((c) => [c.id, c]));
  return data!
    .filter((c) => c.parent_id && c.is_active)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      root: bySlugId.get(c.parent_id!)!.slug,
      purpose: bySlugId.get(c.parent_id!)!.purpose ?? c.purpose,
      keywords: c.match_keyword ?? [],
      excludes: c.exclude_keyword ?? [],
    }));
}

const categories = await loadCategories();
const parentOf = new Map<string, string>();
{
  const { data } = await db.from("recommendation_categories").select("id, parent_id");
  for (const c of data ?? []) if (c.parent_id) parentOf.set(c.id, c.parent_id);
}

// Keyset paging by barcode: large offsets time out on the full catalogue.
// Pass a barcode as the first argument to resume after it.
let last = process.argv[2] ?? "", seen = 0, saved = 0;
for (;;) {
  const { data, error } = await db.from("products").select(PRODUCT_COLUMNS).gt("barcode", last).order("barcode").limit(1000);
  if (error) throw error;
  if (!data?.length) break;
  const rows = [];
  for (const raw of data) {
    seen++;
    const product = rowToProduct(raw as unknown as ProductRow);
    if (!product.brand || !product.ingredientsText || product.ingredientsText.length < 8) continue;
    const match = categorise(product, categories);
    if (!match) continue;
    const profile = profileOf(product);
    if (!profile) continue;
    rows.push({
      barcode: product.barcode,
      product_name: product.name,
      brand: product.brand,
      image_url: product.imageUrl ?? null,
      category_id: parentOf.get(match.category.id) ?? null,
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
      data_source: raw.source,
      data_confidence: match.confidence === "high" ? "high_confidence" : "medium_confidence",
      needs_verification: false,
    });
  }
  if (rows.length) {
    const { error: upErr } = await db.from("recommendation_products").upsert(rows, { onConflict: "barcode" });
    if (upErr) throw upErr;
    saved += rows.length;
  }
  last = (data[data.length - 1] as { barcode: string }).barcode;
  console.log(`seen ${seen}, saved ${saved}`);
}
console.log("done", { seen, saved });
