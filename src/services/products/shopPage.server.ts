import { reviewedShopPageBarcode, sameShopPage, shopPageKey } from "./shopPage";

/**
 * The catalogue barcode saved against a retailer product page, or null when that page has not
 * been linked to a product. Only owner-reviewed pages and links already stored with a product count: nothing is guessed
 * from the page's name, so an unlinked page never gets a score.
 */
export async function barcodeForShopPage(url: string): Promise<string | null> {
  const page = shopPageKey(url);
  if (!page) return null;
  const reviewed = reviewedShopPageBarcode(page);
  if (reviewed) return reviewed;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const like = `%${page.key}%`;

  const [catalogue, labels] = await Promise.all([
    supabaseAdmin.from("nura_products").select("barcode, source_url").ilike("source_url", like).order("barcode").limit(50),
    supabaseAdmin
      .from("staged_products")
      .select("linked_barcode, source_url")
      .eq("reviewed", true)
      .not("linked_barcode", "is", null)
      .ilike("source_url", like)
      .order("linked_barcode")
      .limit(50),
  ]);
  if (catalogue.error) throw catalogue.error;
  const hit = catalogue.data.find((r) => r.barcode && sameShopPage(page, r.source_url));
  if (hit?.barcode) return hit.barcode;
  if (labels.error) throw labels.error;
  return labels.data.find((r) => sameShopPage(page, r.source_url))?.linked_barcode ?? null;
}
