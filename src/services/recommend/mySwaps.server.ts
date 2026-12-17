import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Swap } from "./engine";
import { findSwaps } from "./swaps.server";

type Db = SupabaseClient<Database>;

export type MySwap = {
  original: { barcode: string; name: string; brand: string | null; score: number };
  swap: Swap | null;
};

/**
 * Best swap for each of a member's lowest-scoring scanned products. The caller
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

    const profiles: { barcode: string; product_name: string; brand: string | null; slainte_score: number | null }[] = [];
    for (let i = 0; i < barcodes.length; i += 150) {
      const { data } = await supabaseAdmin
        .from("recommendation_products")
        .select("barcode, product_name, brand, slainte_score")
        .in("barcode", barcodes.slice(i, i + 150));
      profiles.push(...(data ?? []));
    }
    const lowest = profiles
      .filter((p) => typeof p.slainte_score === "number" && p.slainte_score < 75)
      .sort((a, b) => (a.slainte_score ?? 0) - (b.slainte_score ?? 0))
      .slice(0, 10);

    return Promise.all(
      lowest.map(async (p) => {
        const result = await findSwaps(supabaseAdmin, p.barcode, 1);
        return {
          original: { barcode: p.barcode, name: p.product_name, brand: p.brand, score: p.slainte_score ?? 0 },
          swap: result.swaps[0] ?? null,
        };
      }),
    );
}
