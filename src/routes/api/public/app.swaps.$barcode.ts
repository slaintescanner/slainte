import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Band, Swap } from "@/lib/api-schemas/product";

// The same three Better Swaps every visitor sees on a product page.
export const Route = createFileRoute("/api/public/app/swaps/$barcode")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSwaps",
        public: true,
        input: z.object({ barcode: z.string() }),
        output: z.object({ swaps: z.array(Swap) }),
        handler: async ({ input }) => {
          if (!/^\d{6,14}$/.test(input.barcode)) return { swaps: [] };
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { findSwaps } = await import("@/services/recommend/swaps.server");
          const { shortProductName } = await import("@/services/products/displayName");
          const result = await findSwaps(supabaseAdmin, input.barcode, 3);
          return {
            swaps: result.swaps.slice(0, 3).map((s) => ({
              barcode: s.barcode,
              name: shortProductName(s) || s.name,
              brand: s.brand,
              imageUrl: s.imageUrl?.startsWith("https://") ? s.imageUrl : null,
              score: s.score,
              band: Band.safeParse(s.band).success ? (s.band as z.infer<typeof Band>) : null,
              gain: s.gain,
              reasons: s.reasons.slice(0, 2),
              cautions: s.cautions ?? [],
            })),
          };
        },
      }),
    ),
  },
});
