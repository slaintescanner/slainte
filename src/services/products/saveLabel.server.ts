/**
 * Saves what a pack photo showed against a barcode, merging with whatever is already on file:
 * the stored name, image and figures the photo did not show are kept. One writer for the web's
 * "Fill the gaps from the pack" and the phone's label photos on a product that is already known.
 */
import type { LabelData } from "./labelData";
import { sourceAfterLabelPhoto } from "./protectedSources";
import { normalizeBarcode, type ProductLookupResult } from "./types";

export async function saveLabelRecord(
  rawBarcode: string,
  label: LabelData,
): Promise<ProductLookupResult> {
  const barcode = normalizeBarcode(rawBarcode);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const existing = await supabaseAdmin
    .from("products")
    .select(
      "barcode, name, brand, image_url, category, ingredients_text, nutriments, additives, nova_group, source",
    )
    .eq("barcode", barcode)
    .maybeSingle();

  const per100 = label.per100g ?? {};
  const nutriments: Record<string, number> = {};
  const put = (key: string, value: number | null | undefined) => {
    if (typeof value === "number" && Number.isFinite(value)) nutriments[key] = value;
  };
  put("energy-kcal_100g", per100.energyKcal);
  put("fat_100g", per100.fat);
  put("saturated-fat_100g", per100.saturatedFat);
  put("carbohydrates_100g", per100.carbohydrate);
  put("sugars_100g", per100.sugars);
  put("fiber_100g", per100.fibre);
  put("proteins_100g", per100.protein);
  put("salt_100g", per100.salt);
  // Remember the salt the pack photo showed, so the typo filter trusts it.
  put("labelPhotoSalt100g", per100.salt);

  const name = existing.data?.name || label.productName || label.brand || "Unnamed product";
  const brand = existing.data?.brand || label.brand || null;
  const ingredientsText = label.ingredientsText || existing.data?.ingredients_text || null;

  const raw: Record<string, unknown> = {
    code: barcode,
    product_name: name,
    brands: brand,
    ingredients_text: ingredientsText,
    nutriments: {
      ...((existing.data?.nutriments as Record<string, number>) ?? {}),
      ...nutriments,
    },
    allergens_tags: (label.allergensContains ?? []).map((entry) => `en:${entry.toLowerCase()}`),
    traces_tags: (label.allergensTraces ?? []).map((entry) => `en:${entry.toLowerCase()}`),
    serving_size: label.servingSize ?? null,
    categories_tags: existing.data?.category ? [`en:${existing.data.category}`] : [],
    image_front_url: existing.data?.image_url ?? null,
    last_modified_t: Math.floor(Date.now() / 1000),
  };

  const merged = {
    barcode,
    name,
    brand,
    image_url: existing.data?.image_url ?? null,
    category: existing.data?.category ?? null,
    ingredients_text: ingredientsText,
    nutriments: raw["nutriments"] as never,
    additives: existing.data?.additives ?? [],
    nova_group: existing.data?.nova_group ?? null,
    // A photographed pack outranks any open database record, so a later refresh
    // can never replace what the person read off the label.
    source: sourceAfterLabelPhoto(existing.data?.source),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabaseAdmin.from("products").upsert(merged, { onConflict: "barcode" });
  if (error) throw new Error("Could not save this label. Please try again.");

  const fieldSources: Record<string, string> = {};
  if (label.ingredientsText) fieldSources["ingredients"] = "label_photo";
  if (Object.keys(nutriments).length > 0) fieldSources["nutrition"] = "label_photo";
  if ((label.allergensContains ?? []).length > 0) fieldSources["allergens"] = "label_photo";

  let dataLayer;
  try {
    const { ingestProductRecord } = await import("./ingest.server");
    dataLayer =
      (await ingestProductRecord({
        scannedCode: barcode,
        raw,
        source: "label_photo",
        sourceUrl: `https://nurascan.lovable.app/product/${barcode}`,
        apiVersion: "label_photo_v1",
        fallbackName: name,
        fallbackImage: existing.data?.image_url ?? null,
        fieldSources,
        sourcesUsed: [...(existing.data?.source ? [existing.data.source] : []), "label_photo"],
      })) ?? undefined;
  } catch (layerError) {
    console.error("[nura] label layer write failed", layerError);
  }

  const nutrimentMap = raw["nutriments"] as Record<string, number>;
  return {
    found: true,
    product: {
      id: barcode,
      barcode,
      name,
      brand: brand ?? undefined,
      imageUrl: existing.data?.image_url ?? undefined,
      category: existing.data?.category ?? undefined,
      ingredientsText: ingredientsText ?? undefined,
      additives: existing.data?.additives ?? [],
      novaGroup: existing.data?.nova_group ?? undefined,
      nutriments: {
        energyKcal100g: nutrimentMap["energy-kcal_100g"],
        sugars100g: nutrimentMap["sugars_100g"],
        saturatedFat100g: nutrimentMap["saturated-fat_100g"],
        salt100g: nutrimentMap["salt_100g"],
        fibre100g: nutrimentMap["fiber_100g"],
        protein100g: nutrimentMap["proteins_100g"],
        fat100g: nutrimentMap["fat_100g"],
        carbohydrates100g: nutrimentMap["carbohydrates_100g"],
      },
      organic: false,
      source: merged.source,
      // Photographed just now: the line is written from the label straight away.
      lastScannedAt: new Date().toISOString(),
    },
    dataLayer,
  };
}
