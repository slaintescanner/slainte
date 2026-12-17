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
import { lookupProduct } from "./lookup.server";

/**
 * Public lookup: the shared product cache answers instantly; only a barcode the
 * cache has never seen goes to the live sources. The browser never talks to the
 * open product databases directly.
 */
export const getProductByBarcode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => barcodeSchema.parse(input))
  .handler(async ({ data }): Promise<ProductLookupResult> => lookupProduct(data));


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
    const { saveScanFor } = await import("./scans.server");
    return saveScanFor(context.supabase, context.userId, data.barcode);
  });

export const listScans = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ScanRecord[]> => {
    const { listScansFor } = await import("./scans.server");
    return listScansFor(context.supabase);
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
