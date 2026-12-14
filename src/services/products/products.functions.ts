import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { checkNutriments } from "@/services/score/plausibility";
import { isPetFood } from "./petFood";
import { freshLosesLabelData, isProtectedSource } from "./protectedSources";
import { resolveProduct } from "./sources/resolver";
import { normalizeBarcode, type Product, type ProductDataLayer, type ProductLookupResult, type ScanRecord } from "./types";


const barcodeSchema = z.object({
  barcode: z
    .string()
    .trim()
    // Label-only entries (scored from a verified label before any barcode is
    // known) use a "label-..." key that is read from the catalogue only.
    .transform((value) => (/^label-[a-z0-9-]{3,80}$/.test(value) ? value : value.replace(/\D/g, "")))
    .refine((value) => value.startsWith("label-") || (value.length >= 6 && value.length <= 14), "Barcode must be 6 to 14 digits"),
  /** Set when the person on the product page asks for a fresh source read. */
  forceRefresh: z.boolean().optional(),
});



export { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "./productRow";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "./productRow";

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
 * Public lookup: the shared product cache answers instantly; only a barcode the
 * cache has never seen goes to the live sources. The browser never talks to the
 * open product databases directly.
 */
export const getProductByBarcode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => barcodeSchema.parse(input))
  .handler(async ({ data }): Promise<ProductLookupResult> => {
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
  });


const submitSchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  name: z.string().trim().min(2, "Please add a product name").max(120),
  brand: z.string().trim().max(80).optional(),
  ingredientsText: z.string().trim().max(4000).optional(),
  imageUrl: z.string().url().max(2000).optional(),
  /** Only values printed on the pack, per 100 g or 100 ml. Never estimates. */
  nutriments: z
    .object({
      energyKcal100g: z.number().optional(),
      fat100g: z.number().optional(),
      saturatedFat100g: z.number().optional(),
      carbohydrates100g: z.number().optional(),
      sugars100g: z.number().optional(),
      fibre100g: z.number().optional(),
      protein100g: z.number().optional(),
      salt100g: z.number().optional(),
    })
    .optional(),
  source: z.enum(["community", "label_photo"]).optional(),
});

/** Lets a signed in person add a product the open databases do not carry yet. */
export const submitProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => submitSchema.parse(input))
  .handler(async ({ data }): Promise<ProductLookupResult> => {
    const barcode = normalizeBarcode(data.barcode);
    if (isPetFood({ name: data.name, brand: data.brand })) return { found: false, reason: "not_found" };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const nutriments = data.nutriments ?? {};

    const product: Product = {
      id: barcode,
      barcode,
      name: data.name,
      brand: data.brand || undefined,
      ingredientsText: data.ingredientsText || undefined,
      imageUrl: data.imageUrl || undefined,
      additives: [],
      nutriments,
      organic: false,
      source: data.source ?? "community",
    };

    // A typed or auto-submitted entry never replaces a fuller label already on
    // file (for example when a slow lookup lands first): keep the stored one.
    const current = await supabaseAdmin.from("products").select(PRODUCT_COLUMNS).eq("barcode", barcode).maybeSingle();
    if (current.data) {
      const stored = rowToProduct(current.data as ProductRow);
      if (freshLosesLabelData(stored, product)) return { found: true, product: stored };
    }

    const { error } = await supabaseAdmin.from("products").upsert(
      {
        barcode,
        name: product.name,
        brand: product.brand ?? null,
        image_url: product.imageUrl ?? null,
        category: null,
        ingredients_text: product.ingredientsText ?? null,
        // A photographed pack's salt is remembered so the typo filter trusts it on reload.
        nutriments: (data.source === "label_photo" && typeof nutriments.salt100g === "number"
          ? { ...nutriments, labelPhotoSalt100g: nutriments.salt100g }
          : nutriments) as never,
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

    // A re-scan refreshes the label-driven one-liner and summary for this product.
    await supabaseAdmin
      .from("products")
      .update({ last_scanned_at: new Date().toISOString() })
      .eq("barcode", barcode);

    const details = {
      product_name: cached.data.name,
      brand: cached.data.brand,
      image_url: cached.data.image_url,
    };

    // Reading the label right after scanning the same pack is one visit, not two,
    // so refresh the recent entry instead of adding a second history row.
    const sinceIso = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const recent = await context.supabase
      .from("scans")
      .select("id")
      .eq("user_id", context.userId)
      .eq("barcode", barcode)
      .gte("created_at", sinceIso)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recent.data) {
      const { error } = await context.supabase
        .from("scans")
        .update({ ...details, created_at: new Date().toISOString() })
        .eq("id", recent.data.id);
      if (error) throw new Error("Could not save this scan. Please try again.");
      return { ok: true as const };
    }

    const { error } = await context.supabase.from("scans").insert({
      user_id: context.userId,
      barcode,
      ...details,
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

    const { calculateFoodScore, meetsFoodMinimumData } = await import("@/services/score/foodScore");
    const { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } = await import(
      "@/services/score/cosmeticScore"
    );
    const { calculateSupplementScore, isSupplementProduct } = await import(
      "@/services/score/supplementScore"
    );
    const { cosmeticOneLiner, cosmeticTypeLine, foodHeadline, supplementOneLiner } = await import("@/services/score/oneLiner");
    const { bandFor } = await import("@/services/score/thresholds");

    return rows.map((row) => {
      const product = cached.get(row.barcode);
      const nutriments = product?.nutriments;
      const scorable = nutriments !== undefined && !!product && meetsFoodMinimumData(product);
      const cosmetic = product && isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
      const supplementPath = !cosmetic && !!product && isSupplementProduct(product);
      const supplement = supplementPath && product ? calculateSupplementScore(product) : null;
      const foodScore =
        !cosmetic && !supplementPath && scorable && product ? calculateFoodScore(product) : null;
      const scored = cosmetic ?? supplement ?? foodScore;
      const oneLiner = cosmetic
        ? (product ? cosmeticTypeLine(cosmetic, product) : null) ?? cosmeticOneLiner(
            cosmetic,
            product ? isHouseholdProduct(product) : false,
            bandFor(cosmetic.score).verdict,
          )
        : supplement
          ? supplementOneLiner(supplement, product)
          : foodScore && product
            ? foodHeadline(product, foodScore)
            : null;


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
        ...(oneLiner ? { oneLiner } : {}),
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
