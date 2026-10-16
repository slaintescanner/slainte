/**
 * Server only writes for the richer Sláinte product layer. This runs alongside the
 * existing product cache: nothing here replaces or removes that path, so a
 * failure in this layer never blocks a scan.
 */

import { normaliseProductRecord } from "./normalise";
import { COMPLETENESS_COPY } from "./dataQuality";
import type { ProductDataLayer } from "./types";
import { isPetFood } from "./petFood";

const SOURCE_NAMES: Record<string, string> = {
  open_food_facts: "Open Food Facts",
  open_products_facts: "Open Products Facts",
  open_beauty_facts: "Open Beauty Facts",
  nura_irish: "Sláinte Irish catalogue",
  off_search: "Open Food Facts",
  usda_fdc: "USDA FoodData Central",
  nih_dsld: "NIH Dietary Supplement Label Database",
  label_photo: "Label photo added in Sláinte",
  community: "Sláinte community",
  brand_published: "Brand's own published pack data",
};

export async function ingestProductRecord(input: {
  scannedCode: string;
  raw: Record<string, unknown>;
  source: string;
  sourceUrl: string;
  apiVersion: string;
  fallbackName?: string | null;
  fallbackImage?: string | null;
  additiveTags?: string[];
  fieldSources?: Record<string, string>;
  sourcesUsed?: string[];
}): Promise<ProductDataLayer | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const normalised = normaliseProductRecord(input);
  if (isPetFood({ name: String(normalised.product["product_name"] ?? ""), brand: String(normalised.product["brand"] ?? ""), category: String(normalised.product["category"] ?? ""), categoryTags: normalised.sourceCategories })) return null;

  const upserted = await supabaseAdmin
    .from("nura_products")
    .upsert(normalised.product as never, { onConflict: "barcode" })
    .select("id")
    .maybeSingle();

  if (upserted.error || !upserted.data) {
    console.error("[nura] product layer write failed", upserted.error);
    return null;
  }

  const productId = (upserted.data as { id: string }).id;

  // Replace child rows so a re-check never leaves stale ingredient positions.
  await Promise.all([
    supabaseAdmin.from("nura_product_ingredients").delete().eq("product_id", productId),
    supabaseAdmin.from("nura_product_additives").delete().eq("product_id", productId),
    supabaseAdmin.from("nura_product_allergens").delete().eq("product_id", productId),
  ]);

  const writes: Array<PromiseLike<unknown>> = [];

  if (normalised.ingredients.length > 0) {
    writes.push(
      supabaseAdmin
        .from("nura_product_ingredients")
        .insert(normalised.ingredients.map((row) => ({ ...row, product_id: productId })) as never),
    );
  }
  if (normalised.additives.length > 0) {
    writes.push(
      supabaseAdmin
        .from("nura_product_additives")
        .insert(normalised.additives.map((row) => ({ ...row, product_id: productId })) as never),
    );
  }
  if (normalised.allergens.length > 0) {
    writes.push(
      supabaseAdmin.from("nura_product_allergens").insert(
        normalised.allergens.map((row) => ({
          product_id: productId,
          allergen: row.allergen,
          status: row.status,
          source: input.source,
          confidence: "high",
        })) as never,
      ),
    );
  }
  writes.push(
    supabaseAdmin
      .from("nura_product_nutrition")
      .upsert({ ...normalised.nutrition, product_id: productId } as never, { onConflict: "product_id" }),
  );

  // Remember how the messy source categories mapped, so the mapping is auditable.
  const category = normalised.product["category"] as string;
  if (category && category !== "unknown" && normalised.sourceCategories.length > 0) {
    writes.push(
      supabaseAdmin.from("nura_category_mapping").upsert(
        normalised.sourceCategories.slice(-3).map((sourceCategory) => ({
          source_category: sourceCategory,
          nura_category: category,
          confidence: normalised.product["category_confidence"] as string,
          mapping_method: "keyword_rules",
        })) as never,
        { onConflict: "source_category" },
      ),
    );
  }

  const results = await Promise.allSettled(writes);
  for (const result of results) {
    if (result.status === "rejected") console.error("[nura] product layer child write failed", result.reason);
  }

  return {
    qualityScore: normalised.quality.score,
    completeness: normalised.quality.completeness,
    completenessLabel: COMPLETENESS_COPY[normalised.quality.completeness],
    missing: normalised.quality.missing,
    allergens: normalised.allergens,
    nuraCategory: category,
    categoryConfidence: normalised.product["category_confidence"] as string,
    ingredientsCount: normalised.ingredients.length,
    additivesCount: normalised.additives.length,
    sourceName: SOURCE_NAMES[input.source] ?? input.source,
    sourceUrl: (normalised.product["source_url"] as string) ?? undefined,
    sourceLastUpdated: (normalised.product["source_last_updated"] as string) ?? undefined,
    sourceLicense: (normalised.product["source_license"] as string) ?? undefined,
    servingSize: normalised.nutrition.serving_size ?? undefined,
    fieldSources: input.fieldSources ?? {},
    sourceNames: (input.sourcesUsed ?? [input.source]).map((key) => SOURCE_NAMES[key] ?? key),
  };
}

/** Reads the stored product layer for a barcode, used when the cache already has the product. */
export async function readProductLayer(barcode: string): Promise<ProductDataLayer | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data, error } = await supabaseAdmin
    .from("nura_products")
    .select(
      "id, category, category_confidence, data_quality_score, data_completeness, ingredients_count, additives_count, source, source_url, source_last_updated, source_license, field_sources, sources_used",
    )
    .eq("barcode", barcode)
    .maybeSingle();

  if (error || !data) return null;

  const [allergens, nutrition] = await Promise.all([
    supabaseAdmin.from("nura_product_allergens").select("allergen, status").eq("product_id", data.id),
    supabaseAdmin
      .from("nura_product_nutrition")
      .select("serving_size")
      .eq("product_id", data.id)
      .maybeSingle(),
  ]);

  const completeness = (data.data_completeness ?? "limited") as ProductDataLayer["completeness"];
  const missing: string[] = [];
  if (!data.ingredients_count) missing.push("ingredient list");
  if (!(allergens.data ?? []).length) missing.push("allergen declaration");

  return {
    qualityScore: data.data_quality_score ?? 0,
    completeness,
    completenessLabel: COMPLETENESS_COPY[completeness],
    missing,
    allergens: (allergens.data ?? []).map((row) => ({
      allergen: row.allergen,
      status: row.status as ProductDataLayer["allergens"][number]["status"],
    })),
    nuraCategory: data.category ?? "unknown",
    categoryConfidence: data.category_confidence ?? "none",
    ingredientsCount: data.ingredients_count ?? 0,
    additivesCount: data.additives_count ?? 0,
    sourceName: SOURCE_NAMES[data.source] ?? data.source,
    sourceUrl: data.source_url ?? undefined,
    sourceLastUpdated: data.source_last_updated ?? undefined,
    sourceLicense: data.source_license ?? undefined,
    servingSize: nutrition.data?.serving_size ?? undefined,
    fieldSources: (data.field_sources ?? {}) as Record<string, string>,
    sourceNames: (data.sources_used ?? data.source)
      .split(",")
      .map((key: string) => key.trim())
      .filter(Boolean)
      .map((key: string) => SOURCE_NAMES[key] ?? key),
  };
}
