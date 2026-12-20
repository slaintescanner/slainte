import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, ProductCard, SwapCard } from "@/lib/api-schemas/product";

// The phone's shop browser sends what the open product page states (its name, any barcode in its
// product data and its visible text) and gets the Sláinte Score and the best swap back. The text
// is read for the label and thrown away: nothing from the page is stored. With byName the phone
// asks for the product the page names, for a page that prints no label.
export const Route = createFileRoute("/api/public/app/shop-score")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "scoreShopPage",
        input: z.object({
          url: z.string().max(2000),
          name: z.string().max(400).optional(),
          brand: z.string().max(200).optional(),
          gtins: z.array(z.string().max(40)).max(8).optional(),
          text: z.string().max(60000).optional(),
          product: z.boolean().optional(),
          byName: z.boolean().optional(),
        }),
        output: z.object({
          status: z.enum(["scored", "unscored", "not_product"]),
          basis: z.enum(["catalogue", "page"]).nullable(),
          barcode: z.string().nullable(),
          name: z.string().nullable(),
          brand: z.string().nullable(),
          imageUrl: z.string().nullable(),
          score: z.number().nullable(),
          band: Band.nullable(),
          headline: z.string().nullable(),
          summary: z.string().nullable(),
          swap: SwapCard.nullable(),
          swapInShop: z.boolean().nullable().optional(),
          swapUrl: z.string().nullable().optional(),
          byName: z.boolean().optional(),
          near: z.array(ProductCard).max(4).optional(),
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
