import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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



export type ProductRow = {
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

/** Some rows were stored with raw Open Food Facts keys; read those too. */
const RAW_KEY_MAP: Record<string, string> = {
  "energy-kcal_100g": "energyKcal100g",
  sugars_100g: "sugars100g",
  "saturated-fat_100g": "saturatedFat100g",
  salt_100g: "salt100g",
  fiber_100g: "fibre100g",
  fibre_100g: "fibre100g",
  proteins_100g: "protein100g",
  protein_100g: "protein100g",
  fat_100g: "fat100g",
};

function normaliseNutriments(value: unknown): Product["nutriments"] {
  const source = (value ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = { ...source };
  for (const [rawKey, key] of Object.entries(RAW_KEY_MAP)) {
    const v = source[rawKey];
    if (out[key] === undefined && typeof v === "number" && Number.isFinite(v)) out[key] = v;
  }
  return out as Product["nutriments"];
}

export function rowToProduct(row: ProductRow): Product {
  const raw = normaliseNutriments(row.nutriments);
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

export const PRODUCT_COLUMNS =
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
 * Public lookup: the shared product cache answers instantly; only a barcode the
 * cache has never seen goes to the live sources. The browser never talks to the
 * open product databases directly.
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


      // The cache answers immediately, every time. Records are refreshed only
      // when the person on the product page asks for a fresh read — a scan
      // never waits on the live sources for a product Sláinte already knows.
      const userWritten = row.source === "community" || row.source === "label_photo";
      if (data.forceRefresh && !userWritten) {
        try {
          const fresh = await resolveProduct(barcode);
          if (fresh) return await storeResolved(barcode, fresh);
        } catch (error) {
          // A failed refresh must never break a scan: fall through to the cache.
          console.error("[nura] product cache refresh failed", error);
        }
      }

      return { found: true, product: rowToProduct(row), dataLayer: await safeReadLayer(barcode) };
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
  ingredientsText: z.string().trim().max(4000).optional(),
  imageUrl: z.string().url().max(2000).optional(),
  /** Only values printed on the pack, per 100 g or 100 ml. Never estimates. */
  nutriments: z
    .object({
      energyKcal100g: z.number().optional(),
      fat100g: z.number().optional(),
      saturatedFat100g: z.number().optional(),
      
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

    const { error } = await supabaseAdmin.from("products").upsert(
      {
        barcode,
        name: product.name,
        brand: product.brand ?? null,
        image_url: product.imageUrl ?? null,
        category: null,
        ingredients_text: product.ingredientsText ?? null,
        nutriments: nutriments as never,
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

    const { calculateFoodScore } = await import("@/services/score/foodScore");
    const { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } = await import(
      "@/services/score/cosmeticScore"
    );
    const { cosmeticOneLiner, productOneLiner } = await import("@/services/score/oneLiner");
    const { bandFor } = await import("@/services/score/thresholds");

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
      const foodScore = !cosmetic && scorable && product ? calculateFoodScore(product) : null;
      const scored = cosmetic ?? foodScore;
      const oneLiner = cosmetic
        ? cosmeticOneLiner(
            cosmetic,
            product ? isHouseholdProduct(product) : false,
            bandFor(cosmetic.score).verdict,
          )
        : foodScore && product
          ? productOneLiner(product, foodScore)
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
