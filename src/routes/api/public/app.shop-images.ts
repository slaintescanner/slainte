import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// For a shop product page whose text states no ingredients: the phone sends the addresses of the
// page's product photos, and Sláinte reads the label printed in them and scores it. Signed-in
// callers only. The photos are read and thrown away: nothing from the page is stored.
export const Route = createFileRoute("/api/public/app/shop-images")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "scoreShopImages",
        input: z.object({
          url: z.string().max(2000),
          name: z.string().min(2).max(400),
          brand: z.string().max(200).optional(),
          product: z.boolean().optional(),
          images: z
            .array(z.object({ url: z.string().max(600), alt: z.string().max(200).optional() }))
            .min(1)
            .max(8),
        }),
        output: z.object({
          status: z.enum(["scored", "unscored", "not_product"]),
          name: z.string().nullable(),
          brand: z.string().nullable(),
          score: z.number().nullable(),
          band: Band.nullable(),
          headline: z.string().nullable(),
          summary: z.string().nullable(),
          swap: SwapCard.nullable(),
          swapInShop: z.boolean().nullable(),
          swapUrl: z.string().nullable(),
        }),
        handler: async ({ input, request }) => {
          const { scoreShopPage } = await import("@/services/products/shopPageScore.server");
          const country = (request.headers.get("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
          return scoreShopPage(input, country);
        },
      }),
    ),
  },
});
