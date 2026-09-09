import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { lookupProduct } from "./openFoodFactsAdapter";
import { resolveProduct } from "./sources/resolver";
import { checkNutriments } from "@/services/score/plausibility";
import { normalizeBarcode, type Product, type ProductDataLayer, type ProductLookupResult, type ScanRecord } from "./types";


const barcodeSchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  /** Set when the person on the product page asks for a fresh source read. */
  forceRefresh: z.boolean().optional(),
});

/** Cached product rows older than this are re-read from the sources on lookup. */
const PRODUCT_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;


type ProductRow = {
  barcode: string;
  name: string;
  brand: string | null;
  image_url: string | null;
  category: string | null;
  ingredients_text: string | null;
  nutriments: unknown;
  additives: string[] | null;
  nova_group: number | null;
  source: string;
  updated_at: string;

};

function rowToProduct(row: ProductRow): Product {
  const raw = (row.nutriments ?? {}) as Product["nutriments"];
  const labels = raw.labels ?? [];
  const checked = checkNutriments({
    name: row.name,
    brand: row.brand ?? undefined,
    category: row.category ?? undefined,
    nutriments: raw,
  });
  return {
    id: row.barcode,
    barcode: row.barcode,
    name: row.name,
    brand: row.brand ?? undefined,
    imageUrl: row.image_url ?? undefined,
    category: row.category ?? undefined,
    ingredientsText: row.ingredients_text ?? undefined,
    additives: row.additives ?? [],
    novaGroup: row.nova_group ?? undefined,
    nutriments: checked.nutriments,
    organic: labels.some((label) => label.includes("organic") || label.includes("bio")),
    source: row.source,
    ...(checked.issues.length > 0 ? { dataWarnings: checked.issues } : {}),
  };
}

const PRODUCT_COLUMNS =
  "barcode, name, brand, image_url, category, ingredients_text, nutriments, additives, nova_group, source, updated_at";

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

  const { error } = await supabaseAdmin.from("products").upsert(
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
  );
  if (error) console.error("[nura] product cache write failed", error);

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
 * Public lookup: shared product cache first, Open Food Facts second.
 * The browser never talks to Open Food Facts directly.
 */
export const getProductByBarcode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => barcodeSchema.parse(input))
  .handler(async ({ data }): Promise<ProductLookupResult> => {
    const barcode = normalizeBarcode(data.barcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const cached = await supabaseAdmin
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("barcode", barcode)
      .maybeSingle();

    if (cached.data) {
      let row = cached.data as ProductRow;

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


      // Cached rows go stale: source databases get corrected and Sláinte's own
      // lookup keeps improving, so re-read once past the TTL, or on request.
      const cachedAt = new Date(row.updated_at).getTime();
      const isStale = Number.isFinite(cachedAt) && Date.now() - cachedAt > PRODUCT_CACHE_TTL_MS;
      const userWritten = row.source === "community" || row.source === "label_photo";
      if ((data.forceRefresh || isStale) && !userWritten) {
        try {
          const fresh = await resolveProduct(barcode);
          if (fresh) return await storeResolved(barcode, fresh);
        } catch (error) {
          // A failed refresh must never break a scan: fall through to the cache.
          console.error("[nura] product cache refresh failed", error);
        }
      }

      // Older cache rows were written before we widened the photo lookup, so
      // backfill the real product photo once instead of leaving a blank tile.
      if (!row.image_url && row.source !== "community") {
        try {
          const fresh = await lookupProduct(barcode);
          if (fresh?.imageUrl) {
            await supabaseAdmin
              .from("products")
              .update({ image_url: fresh.imageUrl, updated_at: new Date().toISOString() })
              .eq("barcode", barcode);
            return {
              found: true,
              product: { ...rowToProduct(row), imageUrl: fresh.imageUrl },
              dataLayer: await safeReadLayer(barcode),
            };
          }
        } catch (error) {
          console.error("[nura] image backfill failed", error);
        }
      }

      // Thin cached rows, common for Irish own-label packs, are refreshed once
      // so a brand or ingredient list Sláinte can now fill does not stay blank.
      let row2 = row;
      if ((!row.brand || !row.ingredients_text) && row.source !== "community" && row.source !== "label_photo") {
        try {
          const fresh = await resolveProduct(barcode);
          if (fresh && (fresh.product.brand || fresh.product.ingredientsText)) {
            const patch = {
              name: fresh.product.name || row.name,
              brand: fresh.product.brand ?? row.brand,
              ingredients_text: fresh.product.ingredientsText ?? row.ingredients_text,
              updated_at: new Date().toISOString(),
            };
            await supabaseAdmin.from("products").update(patch).eq("barcode", barcode);
            row2 = { ...row, ...patch } as ProductRow;
          }
        } catch (error) {
          console.error("[nura] thin cache refresh failed", error);
        }
      }

      let dataLayer = await safeReadLayer(barcode);

      // A product cached before the richer layer existed gets backfilled once.
      if (!dataLayer && row.source !== "community") {
        try {
          const fresh = await resolveProduct(barcode);
          if (fresh) {
            const { ingestProductRecord } = await import("./ingest.server");
            dataLayer =
              (await ingestProductRecord({
                scannedCode: barcode,
                raw: fresh.raw,
                source: fresh.source,
                sourceUrl: fresh.url,
                apiVersion: fresh.apiVersion,
                fallbackName: fresh.product.name,
                fallbackImage: fresh.product.imageUrl ?? null,
                additiveTags: fresh.product.additives,
                fieldSources: fresh.fieldSources,
                sourcesUsed: fresh.sourcesUsed,
              })) ?? undefined;
          }
        } catch (error) {
          console.error("[nura] product layer backfill failed", error);
        }
      }

      return { found: true, product: rowToProduct(row2), dataLayer };
    }

    let found: Awaited<ReturnType<typeof resolveProduct>> = null;
    try {
      found = await resolveProduct(barcode);
    } catch (error) {
      console.error("[nura] product lookup failed", error);
      return { found: false, reason: "network_error" };
    }

    if (!found) return { found: false, reason: "not_found" };

    return await storeResolved(barcode, found);
  });


const submitSchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  name: z.string().trim().min(2, "Please add a product name").max(120),
  brand: z.string().trim().max(80).optional(),
  ingredientsText: z.string().trim().max(2000).optional(),
});

/** Lets a signed in person add a product the open databases do not carry yet. */
export const submitProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => submitSchema.parse(input))
  .handler(async ({ data }): Promise<ProductLookupResult> => {
    const barcode = normalizeBarcode(data.barcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const product: Product = {
      id: barcode,
      barcode,
      name: data.name,
      brand: data.brand || undefined,
      ingredientsText: data.ingredientsText || undefined,
      additives: [],
      nutriments: {},
      organic: false,
      source: "community",
    };

    const { error } = await supabaseAdmin.from("products").upsert(
      {
        barcode,
        name: product.name,
        brand: product.brand ?? null,
        image_url: null,
        category: null,
        ingredients_text: product.ingredientsText ?? null,
        nutriments: {} as never,
        additives: [],
        nova_group: null,
        source: product.source,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "barcode" },
    );
    if (error) throw new Error("Could not save this product. Please try again.");

    return { found: true, product };
  });

export const saveScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => barcodeSchema.parse(input))
  .handler(async ({ data, context }) => {
    const barcode = normalizeBarcode(data.barcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const cached = await supabaseAdmin
      .from("products")
      .select("barcode, name, brand, image_url")
      .eq("barcode", barcode)
      .maybeSingle();

    if (!cached.data) return { ok: false as const };

    const { error } = await context.supabase.from("scans").insert({
      user_id: context.userId,
      barcode,
      product_name: cached.data.name,
      brand: cached.data.brand,
      image_url: cached.data.image_url,
    });
    if (error) throw new Error("Could not save this scan. Please try again.");

    return { ok: true as const };
  });

export const listScans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ScanRecord[]> => {
    const { data, error } = await context.supabase
      .from("scans")
      .select("id, barcode, product_name, brand, image_url, created_at")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) throw new Error("Could not load your scans.");

    const rows = data ?? [];
    const barcodes = [...new Set(rows.map((row) => row.barcode))];

    /** Cached product data per barcode, used for titles, photos and scores. */
    const cached = new Map<string, Product>();
    /** Last resort photo from the richer product layer. */
    const layerImages = new Map<string, string>();

    if (barcodes.length > 0) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const [products, layer] = await Promise.all([
        supabaseAdmin.from("products").select(PRODUCT_COLUMNS).in("barcode", barcodes),
        supabaseAdmin
          .from("nura_products")
          .select("barcode, product_image_url, product_image_small_url")
          .in("barcode", barcodes),
      ]);
      for (const row of products.data ?? []) {
        cached.set(row.barcode, rowToProduct(row as ProductRow));
      }
      for (const row of layer.data ?? []) {
        const image = row.product_image_url ?? row.product_image_small_url;
        if (image) layerImages.set(row.barcode, image);
      }
    }

    const { calculateFoodScore } = await import("@/services/score/foodScore");
    const { calculateCosmeticScore, isCosmeticProduct } = await import(
      "@/services/score/cosmeticScore"
    );

    return rows.map((row) => {
      const product = cached.get(row.barcode);
      const nutriments = product?.nutriments;
      const scorable =
        nutriments !== undefined &&
        [
          nutriments.energyKcal100g,
          nutriments.sugars100g,
          nutriments.saturatedFat100g,
          nutriments.salt100g,
        ].some((value) => typeof value === "number");
      const cosmetic = product && isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
      const scored = cosmetic ?? (scorable && product ? calculateFoodScore(product) : null);


      const imageUrl =
        row.image_url ?? product?.imageUrl ?? layerImages.get(row.barcode) ?? undefined;
      const brand = product?.brand ?? row.brand ?? undefined;

      return {
        id: row.id,
        barcode: row.barcode,
        productName: product?.name ?? row.product_name,
        ...(brand ? { brand } : {}),
        ...(imageUrl ? { imageUrl } : {}),
        createdAt: row.created_at,
        ...(scored ? { score: scored.score, band: scored.band } : {}),
      } satisfies ScanRecord;
    });
  });


export const deleteScan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("scans").delete().eq("id", data.id);
    if (error) throw new Error("Could not remove this scan.");
    return { ok: true as const };
  });

const correctionSchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  field: z.enum(["product_name", "brand", "ingredients", "nutrition", "allergens", "image", "other"]),
  suggestedValue: z.string().trim().max(2000).optional(),
  note: z.string().trim().max(1000).optional(),
});

/**
 * Lets a signed in person flag something wrong in a product record. Corrections
 * are stored for review and never change the live record on their own.
 */
export const submitProductCorrection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => correctionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const barcode = normalizeBarcode(data.barcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const existing = await supabaseAdmin
      .from("nura_products")
      .select("id")
      .eq("barcode", barcode)
      .maybeSingle();

    const { error } = await context.supabase.from("nura_product_corrections").insert({
      product_id: existing.data?.id ?? null,
      barcode,
      user_id: context.userId,
      field: data.field,
      suggested_value: data.suggestedValue ?? null,
      user_note: data.note ?? null,
    });
    if (error) throw new Error("Could not send this correction. Please try again.");

    return { ok: true as const };
  });
