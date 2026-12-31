import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { SwapCard } from "@/lib/api-schemas/product";

// Better Swaps for one product, on the site's rule: three for everyone, the
// full list for Sláinte+ members (checked here, not on the phone).
export const Route = createFileRoute("/api/public/app/swaps/$barcode")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSwaps",
        public: true,
        // `shop` keeps the list to what one in-app shop sells, for someone browsing its website.
        input: z.object({ barcode: z.string(), shop: z.string().max(20).optional() }),
        output: z.object({
          swaps: z.array(SwapCard),
          total: z.number(),
          isMember: z.boolean(),
          shelf: z.string().nullable(),
        }),
        handler: async ({ input, userId, request }) => {
          if (!/^\d{6,14}$/.test(input.barcode)) return { swaps: [], total: 0, isMember: false, shelf: null };
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { findSwaps, isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
          const { toSwapCard } = await import("@/services/products/phoneSwap.server");
          const { asShopId } = await import("@/services/products/shopPage");
          const [isMember, result] = await Promise.all([
            userId ? isMemberOrAdmin(supabaseAdmin, userId) : Promise.resolve(false),
            // Visitor country from the edge, as the site does; Ireland by default.
            findSwaps(
              supabaseAdmin,
              input.barcode,
              undefined,
              (request.headers.get("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE",
              asShopId(input.shop),
              // Only a signed-in person's request may save a newly worked out profile.
              !!userId,
            ),
          ]);
          const shown = isMember ? result.swaps : result.swaps.slice(0, 3);
          return { swaps: shown.map(toSwapCard), total: result.swaps.length, isMember, shelf: result.shelf };
        },
      }),
    ),
  },
});
