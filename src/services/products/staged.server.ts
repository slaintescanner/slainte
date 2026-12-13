import { findPagedStagedMatch } from "./stagedMatch";

export interface StagedRow {
  id: string;
  brand: string;
  product_name: string;
  category: string | null;
  ingredients_text: string;
  nutriments: Record<string, number>;
  image_url: string | null;
  source_url: string | null;
}

/** Finds a verified product waiting for its barcode that matches the pack front. */
export async function findStagedProduct(read: { brand?: string | undefined; productName: string; sizeText?: string | undefined }) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const matched = await findPagedStagedMatch(read, async (offset, limit) => {
    const { data, error } = await supabaseAdmin
      .from("staged_products")
      .select("id, brand, product_name")
      .is("linked_barcode", null)
      .eq("reviewed", true)
      .order("id")
      .range(offset, offset + limit - 1);
    if (error || !data) return null;
    return data.map((row) => ({ ...row, productName: row.product_name }));
  });
  if (!matched) return null;
  const { data, error } = await supabaseAdmin
    .from("staged_products")
    .select("id, brand, product_name, category, ingredients_text, nutriments, image_url, source_url")
    .is("linked_barcode", null)
    .eq("reviewed", true)
    .eq("id", matched.id)
    .maybeSingle();
  if (error || !data) return null;
  return { ...(data as unknown as StagedRow), productName: data.product_name };
}

/** Binds the scanned barcode to the staged product so it is never offered again. */
export async function linkStagedProduct(id: string, barcode: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin
    .from("staged_products")
    .update({ linked_barcode: barcode, linked_at: new Date().toISOString() })
    .eq("id", id)
    .is("linked_barcode", null);
}
