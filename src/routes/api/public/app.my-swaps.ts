import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// Sláinte+ members: the best swap for each of their lowest-scoring scans.
export const Route = createFileRoute("/api/public/app/my-swaps")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMySwaps",
        output: z.object({
          items: z.array(
            z.object({
              original: z.object({
                barcode: z.string(),
                name: z.string(),
                brand: z.string().nullable(),
                score: z.number(),
                band: Band,
                irish: z.boolean(),
                imageUrl: z.string().nullable().optional(),
              }),
              swap: SwapCard.nullable(),
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
          if (!(await isMemberOrAdmin(supabaseAdmin, userId))) throw apiError(403, "Members only");
          const { mySwapsFor } = await import("@/services/recommend/mySwaps.server");
          const { toSwapCard } = await import("@/services/products/phoneSwap.server");
          const { isIrishProduct } = await import("@/services/products/irish");
          const { shortProductName } = await import("@/services/products/displayName");
          const { bandFor } = await import("@/services/score/thresholds");
          const items = await mySwapsFor(supabaseAdmin, supabase, userId);
          return {
            items: items.map(({ original, swap }) => ({
              original: {
                ...original,
                name: shortProductName({ barcode: original.barcode, name: original.name, brand: original.brand ?? undefined }) || original.name,
                band: Band.parse(bandFor(original.score).band),
                irish: isIrishProduct(original),
              },
              swap: swap ? toSwapCard(swap) : null,
            })),
          };
        },
      }),
    ),
  },
});
