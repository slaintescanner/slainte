import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { Band } from "@/lib/api-schemas/product";

// Deeper Insights for Sláinte+ members: membership is checked here, not on the phone.
export const Route = createFileRoute("/api/public/app/insights")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyInsights",
        output: z.object({
          total: z.number(),
          scored: z.number(),
          average: z.number().nullable(),
          bands: z.array(z.object({ band: Band, count: z.number() })),
          categories: z.array(z.object({ category: z.string(), count: z.number() })),
          lowest: z.array(
            z.object({ barcode: z.string(), name: z.string(), brand: z.string().nullable(), score: z.number(), irish: z.boolean() }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
          if (!(await isMemberOrAdmin(supabaseAdmin, userId))) throw apiError(403, "Members only");
          const { scanInsightsFor } = await import("@/services/insights.server");
          const { isIrishProduct } = await import("@/services/products/irish");
          const { shortProductName } = await import("@/services/products/displayName");
          const data = await scanInsightsFor(supabase, userId);
          return {
            total: data.total,
            scored: data.scored,
            average: data.average,
            bands: data.bands.flatMap((b) => {
              const band = Band.safeParse(b.band);
              return band.success ? [{ band: band.data, count: b.count }] : [];
            }),
            categories: data.categories,
            lowest: data.lowest.map((p) => ({
              ...p,
              name: shortProductName({ barcode: p.barcode, name: p.name, brand: p.brand ?? undefined }) || p.name,
              irish: isIrishProduct(p),
            })),
          };
        },
      }),
    ),
  },
});
