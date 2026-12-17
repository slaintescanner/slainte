import { checkNutriments } from "@/services/score/plausibility";
import { isPetFood } from "./petFood";
import { freshLosesLabelData, isProtectedSource } from "./protectedSources";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "./productRow";
import { resolveProduct } from "./sources/resolver";
import { normalizeBarcode, type Product, type ProductDataLayer, type ProductLookupResult } from "./types";

/** Best effort read of the richer product layer: never blocks a lookup. */
async function safeReadLayer(barcode: string): Promise<ProductDataLayer | undefined> {
  try {
    const { readProductLayer } = await import("./ingest.server");
    return (await readProductLayer(barcode)) ?? undefined;
  } catch (error) {
    console.error("[nura] product layer read failed", error);
    return undefined;
  }
}

type ResolvedProduct = NonNullable<Awaited<ReturnType<typeof resolveProduct>>>;

/** Writes a freshly resolved product into the cache and richer layer. */
async function storeResolved(barcode: string, found: ResolvedProduct): Promise<ProductLookupResult> {
  if (isPetFood(found.product)) return { found: false, reason: "not_found" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // The cache keeps exactly what the source said; the plausibility check runs on
  // the way out, so a later rule change re-reads the original figures.
  const source = found.product;
  const checked = checkNutriments({
    name: source.name,
    brand: source.brand,
    category: source.category,
    nutriments: source.nutriments,
  });
  const product: Product = {
    ...source,
    nutriments: checked.nutriments,
    ...(checked.issues.length > 0 ? { dataWarnings: checked.issues } : {}),
  };

  const { data: stored, error } = await supabaseAdmin.from("products").upsert(
    {
      barcode: product.barcode,
      name: product.name,
      brand: product.brand ?? null,
      image_url: product.imageUrl ?? null,
      category: product.category ?? null,
      ingredients_text: product.ingredientsText ?? null,
      nutriments: source.nutriments as never,
      additives: product.additives,
      nova_group: product.novaGroup ?? null,
      source: product.source,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "barcode" },
  ).select("created_at").maybeSingle();
  if (error) console.error("[nura] product cache write failed", error);
  if (stored?.created_at) product.createdAt = stored.created_at;

  let dataLayer: ProductDataLayer | undefined;
  try {
    const { ingestProductRecord } = await import("./ingest.server");
    dataLayer =
      (await ingestProductRecord({
        scannedCode: barcode,
        raw: found.raw,
        source: found.source,
        sourceUrl: found.url,
        apiVersion: found.apiVersion,
        fallbackName: product.name,
        fallbackImage: product.imageUrl ?? null,
        additiveTags: product.additives,
        fieldSources: found.fieldSources,
        sourcesUsed: found.sourcesUsed,
      })) ?? undefined;
  } catch (layerError) {
    console.error("[nura] product layer write failed", layerError);
  }

  return { found: true, product, dataLayer };
}

/**
 * Shared by the site's product lookup and the phone app's scanner: the cache
 * answers instantly; only a barcode it has never seen goes to the live sources.
 */
export async function lookupProduct(data: { barcode: string; forceRefresh?: boolean | undefined }): Promise<ProductLookupResult> {
    const labelOnly = data.barcode.startsWith("label-");
    const barcode = labelOnly ? data.barcode : normalizeBarcode(data.barcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const cached = await supabaseAdmin
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("barcode", barcode)
      .maybeSingle();

    if (cached.data) {
      let row = cached.data as ProductRow;
      if (isPetFood(rowToProduct(row))) return { found: false, reason: "not_found" };

      // A pack Sláinte has verified by hand beats a thin typed-in or photographed
      // record: the name and brand were read straight off the product.
      const { lookupVerifiedCatalogue } = await import("./sources/verifiedCatalogue");
      const verified = lookupVerifiedCatalogue(barcode);
      if (verified) {
        const raw = verified.raw as Record<string, string | undefined>;
        const patch = {
          name: raw["product_name"] ?? row.name,
          brand: raw["brands"] ?? row.brand,
          ingredients_text: row.ingredients_text || raw["ingredients_text"] || null,
        };
        if (patch.name !== row.name || patch.brand !== row.brand) {
          await supabaseAdmin
            .from("products")
            .update({ ...patch, updated_at: new Date().toISOString() })
            .eq("barcode", barcode);
        }
        row = { ...row, ...patch } as ProductRow;
      }


      // The cache answers immediately, every time. Records are refreshed only
      // when the person on the product page asks for a fresh read — a scan
      // never waits on the live sources for a product Sláinte already knows.
      // Verified labels (scans, community edits, manufacturer handoffs) never get
      // overwritten by a scrape of an older or incomplete record.
      // A refresh is also skipped when the fresh read is thinner than what is
      // stored (no ingredient list, fewer panel figures), so an older source
      // revision can never wipe a score.
      if (data.forceRefresh && !isProtectedSource(row.source)) {
        try {
          const fresh = await resolveProduct(barcode);
          if (fresh && !freshLosesLabelData(rowToProduct(row), fresh.product)) {
            return await storeResolved(barcode, fresh);
          }
        } catch (error) {
          // A failed refresh must never break a scan: fall through to the cache.
          console.error("[nura] product cache refresh failed", error);
        }
      }

      return { found: true, product: rowToProduct(row), dataLayer: await safeReadLayer(barcode) };
    }

    if (labelOnly) return { found: false, reason: "not_found" };

    let found: Awaited<ReturnType<typeof resolveProduct>> = null;
    try {
      found = await resolveProduct(barcode);
    } catch (error) {
      console.error("[nura] product lookup failed", error);
      return { found: false, reason: "network_error" };
    }

    if (!found) return { found: false, reason: "not_found" };

    return await storeResolved(barcode, found);
}
