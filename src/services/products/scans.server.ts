import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "./productRow";
import { normalizeBarcode, type Product, type ScanRecord } from "./types";

type Db = SupabaseClient<Database>;

/**
 * Saves one scan for a signed-in person. `supabase` acts as that person for reads; the row itself is
 * written with the server's own access, so its time and details are always the ones worked out here.
 * Shared by the site and the phone app.
 */
/**
 * When a scan counts as having happened. A phone that was offline sends its own time later; a time in
 * the future, unreadable, or older than 90 days is not trusted and becomes now.
 */
export function scanTime(scannedAt: string | undefined, now = Date.now()): Date {
  const at = scannedAt ? Date.parse(scannedAt) : Number.NaN;
  if (!Number.isFinite(at) || at > now + 5 * 60 * 1000 || at < now - 90 * 24 * 60 * 60 * 1000) return new Date(now);
  return new Date(Math.min(at, now));
}

export async function saveScanFor(supabase: Db, userId: string, rawBarcode: string, scannedAt?: string) {
    const barcode = normalizeBarcode(rawBarcode);
    const at = scanTime(scannedAt);
    const SIX_HOURS = 6 * 60 * 60 * 1000;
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
    // The window sits around the scan's own time, so a scan sent late (or sent twice) still lands on its row.
    const recent = await supabase
      .from("scans")
      .select("id, created_at")
      .eq("user_id", userId)
      .eq("barcode", barcode)
      .gte("created_at", new Date(at.getTime() - SIX_HOURS).toISOString())
      .lte("created_at", new Date(at.getTime() + SIX_HOURS).toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recent.data) {
      // A late arrival never drags a newer visit back in time.
      const newest = new Date(Math.max(at.getTime(), Date.parse(recent.data.created_at)));
      const { error } = await supabaseAdmin
        .from("scans")
        .update({ ...details, created_at: newest.toISOString() })
        .eq("id", recent.data.id)
        .eq("user_id", userId);
      if (error) throw new Error("Could not save this scan. Please try again.");
      return { ok: true as const };
    }

    const { error } = await supabaseAdmin.from("scans").insert({
      user_id: userId,
      barcode,
      ...details,
      created_at: at.toISOString(),
    });
    if (error) throw new Error("Could not save this scan. Please try again.");

    return { ok: true as const };
  }

/** The signed-in person's scans, newest first, scored the same way everywhere. */
export async function listScansFor(supabase: Db): Promise<ScanRecord[]> {
    const { data, error } = await supabase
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
  }
