/**
 * Saves what a pack photo showed against a barcode, merging with whatever is already on file:
 * the stored name, image and figures the photo did not show are kept. One writer for the web's
 * "Fill the gaps from the pack" and the phone's label photos on a product that is already known.
 */
import type { LabelData } from "./labelData";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import { missingPanelKeys, PANEL_KEYS, sourceAfterLabelPhoto, type PanelKey } from "./protectedSources";
import { normalizeBarcode, type ProductLookupResult } from "./types";

export async function saveLabelRecord(
  rawBarcode: string,
  label: LabelData,
  /** True only for the owner. Anyone else fills what the record lacks and never replaces what is on file. */
  trusted = false,
): Promise<ProductLookupResult> {
  const barcode = normalizeBarcode(rawBarcode);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const existing = await supabaseAdmin
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("barcode", barcode)
    .maybeSingle();

  const per100 = label.per100g ?? {};
  const nutriments: Record<string, number> = {};
  // Label details are shared with every shopper: a member adds the figures a record lacks, and
  // only the owner replaces figures already on file.
  const fillOnly = !trusted && Boolean(existing.data);
  const open = new Set<PanelKey>(
    fillOnly && existing.data ? missingPanelKeys(rowToProduct(existing.data as ProductRow)) : PANEL_KEYS,
  );
  const put = (key: string, panel: PanelKey, value: number | null | undefined) => {
    if (open.has(panel) && typeof value === "number" && Number.isFinite(value)) nutriments[key] = value;
  };
  put("energy-kcal_100g", "energyKcal100g", per100.energyKcal);
  put("fat_100g", "fat100g", per100.fat);
  put("saturated-fat_100g", "saturatedFat100g", per100.saturatedFat);
  put("carbohydrates_100g", "carbohydrates100g", per100.carbohydrate);
  put("sugars_100g", "sugars100g", per100.sugars);
  put("fiber_100g", "fibre100g", per100.fibre);
  put("proteins_100g", "protein100g", per100.protein);
  put("salt_100g", "salt100g", per100.salt);
  // Remember the salt the pack photo showed, so the typo filter trusts it.
  put("labelPhotoSalt100g", "salt100g", per100.salt);

  const name = existing.data?.name || label.productName || label.brand || "Unnamed product";
  const brand = existing.data?.brand || label.brand || null;
  const storedIngredients = existing.data?.ingredients_text?.trim() ? existing.data.ingredients_text : null;
  const ingredientsText = (fillOnly ? storedIngredients || label.ingredientsText : label.ingredientsText || storedIngredients) || null;

  // The allergens and serving already declared for the product stay as they are for a member.
  let layer: Awaited<ReturnType<typeof import("./ingest.server").readProductLayer>> = null;
  if (fillOnly) {
    try {
      const { readProductLayer } = await import("./ingest.server");
      layer = await readProductLayer(barcode);
    } catch (layerError) {
      console.error("[nura] label layer read failed", layerError);
    }
  }
  const keptAllergens = layer && layer.allergens.length > 0 ? layer.allergens : null;
  const tag = (entry: string) => `en:${entry.toLowerCase()}`;
  const servingSize = (fillOnly ? layer?.servingSize || label.servingSize : label.servingSize) ?? null;
  const gained =
    !fillOnly ||
    Object.keys(nutriments).length > 0 ||
    ingredientsText !== storedIngredients ||
    (!keptAllergens && (label.allergensContains ?? []).length + (label.allergensTraces ?? []).length > 0) ||
    (!layer?.servingSize && Boolean(label.servingSize));

  const raw: Record<string, unknown> = {
    code: barcode,
    product_name: name,
    brands: brand,
    ingredients_text: ingredientsText,
    nutriments: {
      ...((existing.data?.nutriments as Record<string, number>) ?? {}),
      ...nutriments,
    },
    allergens_tags: keptAllergens
      ? keptAllergens.filter((a) => a.status === "contains").map((a) => tag(a.allergen))
      : (label.allergensContains ?? []).map(tag),
    traces_tags: keptAllergens
      ? keptAllergens.filter((a) => a.status === "traces").map((a) => tag(a.allergen))
      : (label.allergensTraces ?? []).map(tag),
    serving_size: servingSize,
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
    source: gained ? sourceAfterLabelPhoto(existing.data?.source) : (existing.data?.source ?? "label_photo"),
    updated_at: new Date().toISOString(),
  };

  // Nothing the record lacked was in the photo: it stays exactly as it is.
  if (gained) {
    const { error } = await supabaseAdmin.from("products").upsert(merged, { onConflict: "barcode" });
    if (error) throw new Error("Could not save this label. Please try again.");
  }

  const fieldSources: Record<string, string> = {};
  if (label.ingredientsText && ingredientsText === label.ingredientsText) fieldSources["ingredients"] = "label_photo";
  if (Object.keys(nutriments).length > 0) fieldSources["nutrition"] = "label_photo";
  if (!keptAllergens && (label.allergensContains ?? []).length > 0) fieldSources["allergens"] = "label_photo";

  let dataLayer = layer ?? undefined;
  if (gained) try {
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
