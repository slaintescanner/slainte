import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Swap } from "@/services/recommend/engine";

export type ProductSwaps = {
  status: "ok" | "no_shelf" | "no_match";
  shelf: string | null;
  originalScore: number | null;
  swaps: Swap[];
  /** How many swaps exist in total (members see them all). */
  total: number;
  isMember: boolean;
};

/** Free users (and visitors) see this many swaps before the paywall. */
export const FREE_SWAP_LIMIT = 3;

/** Public: three swaps for everyone, the full list for members (verified server-side). */
export const getSwaps = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ barcode: z.string().trim().regex(/^\d{6,14}$/) }).parse(input),
  )
  .handler(async ({ data }): Promise<ProductSwaps> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { findSwaps, isMemberOrAdmin } = await import("@/services/recommend/swaps.server");

    let isMember = false;
    const auth = getRequestHeader("authorization");
    const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
    if (token) {
      const { data: user } = await supabaseAdmin.auth.getUser(token);
      if (user.user) isMember = await isMemberOrAdmin(supabaseAdmin, user.user.id);
    }

    // Visitor country from the edge (no permission prompt); Ireland by default.
    const country = (getRequestHeader("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
    const result = await findSwaps(supabaseAdmin, data.barcode, undefined, country);
    return {
      status: result.status,
      shelf: result.shelf,
      originalScore: result.original?.score ?? null,
      swaps: isMember ? result.swaps : result.swaps.slice(0, FREE_SWAP_LIMIT),
      total: result.swaps.length,
      isMember,
    };
  });

export type MySwap = {
  original: { barcode: string; name: string; brand: string | null; score: number };
  swap: Swap | null;
};

/** Members only: best swap for each of the user's lowest-scoring scanned products. */
export const getMySwaps = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MySwap[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { findSwaps, isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
    if (!(await isMemberOrAdmin(supabaseAdmin, context.userId))) {
      throw new Response("Members only", { status: 403 });
    }

    const { data: scans } = await context.supabase
      .from("scans")
      .select("barcode")
      .eq("user_id", context.userId)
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
  });
