import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// For a shop product page with no label Sláinte can read and no product of that name on file: the
// phone sends the page's product name, Sláinte searches the live web for that exact product's
// printed ingredients and nutrition, and scores what it read with the shop scorer. Signed-in
// callers only. The label is kept under the product's name, so each product is searched for once.
// Nothing is scored from memory: no exact label found means no score.
export const Route = createFileRoute("/api/public/app/shop-online")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "scoreShopOnline",
        input: z.object({
          url: z.string().max(2000),
          name: z.string().min(2).max(400),
          brand: z.string().max(200).optional(),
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
          const none = {
            name: null,
            brand: null,
            score: null,
            band: null,
            headline: null,
            summary: null,
            swap: null,
            swapInShop: null,
            swapUrl: null,
          };
          const { shopOfUrl } = await import("@/services/products/shopPage");
          const shop = shopOfUrl(input.url);
          if (!shop) return { status: "not_product" as const, ...none };
          const { shopPageProductName } = await import("@/services/products/shopPageLabel");
          const name = shopPageProductName(input.name);
          const brand = (input.brand ?? "").trim();
          const { onlineLabel } = await import("@/services/products/shopOnlineLabel.server");
          const read = await onlineLabel({ name, brand, shop });
          if (!read) return { status: "unscored" as const, ...none };
          const { scoreShopPage } = await import("@/services/products/shopPageScore.server");
          const country = (request.headers.get("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
          const scored = await scoreShopPage({ url: input.url, name, ...(brand ? { brand } : {}), product: true, read }, country);
          return {
            status: scored.status,
            name: scored.name,
            brand: scored.brand,
            score: scored.score,
            band: scored.band,
            headline: scored.headline,
            summary: scored.summary,
            swap: scored.swap,
            swapInShop: scored.swapInShop,
            swapUrl: scored.swapUrl,
          };
        },
      }),
    ),
  },
});
