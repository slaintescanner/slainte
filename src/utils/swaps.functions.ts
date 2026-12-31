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
    // Only a signed-in person's request may save a newly worked out profile.
    let signedIn = false;
    const auth = getRequestHeader("authorization");
    const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
    if (token) {
      const { data: user } = await supabaseAdmin.auth.getUser(token);
      if (user.user) {
        signedIn = true;
        isMember = await isMemberOrAdmin(supabaseAdmin, user.user.id);
      }
    }

    // Visitor country from the edge (no permission prompt); Ireland by default.
    const country = (getRequestHeader("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
    const result = await findSwaps(supabaseAdmin, data.barcode, undefined, country, null, signedIn);
    return {
      status: result.status,
      shelf: result.shelf,
      originalScore: result.original?.score ?? null,
      swaps: isMember ? result.swaps : result.swaps.slice(0, FREE_SWAP_LIMIT),
      total: result.swaps.length,
      isMember,
    };
  });

export type { MySwap } from "@/services/recommend/mySwaps.server";
import type { MySwap } from "@/services/recommend/mySwaps.server";

/** Members only: best swap for each of the user's lowest-scoring scanned products. */
export const getMySwaps = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MySwap[]> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
    if (!(await isMemberOrAdmin(supabaseAdmin, context.userId))) {
      throw new Response("Members only", { status: 403 });
    }

    const { mySwapsFor } = await import("@/services/recommend/mySwaps.server");
    return mySwapsFor(supabaseAdmin, context.supabase, context.userId);
  });
