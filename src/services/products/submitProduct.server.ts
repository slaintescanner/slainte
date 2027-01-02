/** Saves a product a signed-in person added, from the web form, a web label photo or the phone's label photo. */
import { isPetFood } from "./petFood";
import { freshLosesLabelData, hasLabelData, missingPanelKeys } from "./protectedSources";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import { normalizeBarcode, type Product, type ProductLookupResult } from "./types";

export interface ProductSubmission {
  barcode: string;
  name: string;
  brand?: string | undefined;
  ingredientsText?: string | undefined;
  imageUrl?: string | undefined;
  /** Only values printed on the pack, per 100 g or 100 ml. Never estimates. */
  nutriments?: Product["nutriments"] | undefined;
  source?: "community" | "label_photo" | undefined;
}

/**
 * `trusted` is true only for the owner. Anyone else may add a product or fill what a record lacks,
 * but never replace label details already on file, because every shopper sees them.
 */
export async function submitProductRecord(data: ProductSubmission, trusted = false): Promise<ProductLookupResult> {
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
    // Just added by a person, so its line is written from the label straight away.
    lastScannedAt: new Date().toISOString(),
  };
  
  // A typed or auto-submitted entry never replaces a fuller label already on
  // file (for example when a slow lookup lands first): keep the stored one.
  const current = await supabaseAdmin.from("products").select(PRODUCT_COLUMNS).eq("barcode", barcode).maybeSingle();
  if (current.data) {
    const stored = rowToProduct(current.data as ProductRow);
    if (freshLosesLabelData(stored, product)) return { found: true, product: stored };
    if (!trusted && hasLabelData(stored)) {
      const given = nutriments as Record<string, unknown>;
      const added: Record<string, number> = {};
      for (const key of missingPanelKeys(stored)) {
        const value = given[key];
        if (typeof value === "number" && Number.isFinite(value)) added[key] = value;
      }
      const ingredients = stored.ingredientsText?.trim() ? undefined : product.ingredientsText;
      const image = stored.imageUrl ? undefined : product.imageUrl;
      if (Object.keys(added).length === 0 && !ingredients && !image) return { found: true, product: stored };
      const kept = (current.data.nutriments && typeof current.data.nutriments === "object" && !Array.isArray(current.data.nutriments)
        ? current.data.nutriments
        : {}) as Record<string, unknown>;
      const { error: fillError } = await supabaseAdmin
        .from("products")
        .update({
          nutriments: { ...kept, ...added } as never,
          ...(ingredients ? { ingredients_text: ingredients } : {}),
          ...(image ? { image_url: image } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("barcode", barcode);
      if (fillError) throw new Error("Could not save this product. Please try again.");
      return {
        found: true,
        product: {
          ...stored,
          ...(ingredients ? { ingredientsText: ingredients } : {}),
          ...(image ? { imageUrl: image } : {}),
          nutriments: { ...stored.nutriments, ...added },
        },
      };
    }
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
}
