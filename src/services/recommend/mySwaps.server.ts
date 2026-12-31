import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Swap } from "./engine";
import { MIN_SCORE_GAIN } from "./engine";
import { findSwaps } from "./swaps.server";

type Db = SupabaseClient<Database>;

const SHOWN = 10;
/** How far down the low scorers to look for ones with a better match. */
const LOOK_AT = 30;

export type MySwap = {
  original: { barcode: string; name: string; brand: string | null; score: number; imageUrl: string | null };
  swap: Swap | null;
};

/**
 * Best swap for a member's lowest-scoring scanned products: the ten lowest that have a
 * genuine better match, so the page is never a list of dead ends. The caller
 * checks membership first. `supabase` acts as the person, `supabaseAdmin`
 * reads the shared swap profiles. Shared by the site and the phone app.
 */
export async function mySwapsFor(supabaseAdmin: Db, supabase: Db, userId: string): Promise<MySwap[]> {
    const { data: scans } = await supabase
      .from("scans")
      .select("barcode")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(500);
    const barcodes = [...new Set((scans ?? []).map((s) => s.barcode))];
    if (barcodes.length === 0) return [];

    const profiles: { barcode: string; product_name: string; brand: string | null; slainte_score: number | null; image_url: string | null }[] = [];
    for (let i = 0; i < barcodes.length; i += 150) {
      const { data } = await supabaseAdmin
        .from("recommendation_products")
        .select("barcode, product_name, brand, slainte_score, image_url")
        .in("barcode", barcodes.slice(i, i + 150));
      profiles.push(...(data ?? []));
    }
    const lowest = profiles
      .filter((p) => typeof p.slainte_score === "number" && p.slainte_score < 75)
      .sort((a, b) => (a.slainte_score ?? 0) - (b.slainte_score ?? 0))
      .slice(0, LOOK_AT);

    const found: MySwap[] = [];
    for (let i = 0; i < lowest.length && found.length < SHOWN; i += SHOWN) {
      const batch = await Promise.all(
        lowest.slice(i, i + SHOWN).map(async (p) => {
          const result = await findSwaps(supabaseAdmin, p.barcode, 1);
          return {
            original: { barcode: p.barcode, name: p.product_name, brand: p.brand, score: p.slainte_score ?? 0, imageUrl: p.image_url },
            swap: result.swaps[0] ?? null,
          };
        }),
      );
      // A few points inside the same band is not worth changing a habit for.
      found.push(...batch.filter((m) => m.swap !== null && m.swap.gain >= MIN_SCORE_GAIN));
    }
    return found.slice(0, SHOWN);
}
