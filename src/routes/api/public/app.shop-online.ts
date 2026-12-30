import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// For a shop product page with no label Sláinte can read and no product of that name on file: the
// phone sends the page's product name, Sláinte searches the live web for that exact product's
// printed ingredients and nutrition, and scores what it read with the shop scorer. Signed-in
// callers only. A found label is kept under the product's name; a miss is asked about again after a day.
// An early ask (the page's first report) leaves a product Sláinte already holds by name unsearched.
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
          /** Sent with the page's first report, before the phone knows whether Sláinte holds the product. */
          early: z.boolean().optional(),
          /** The page's own data says it is a product. Needed on a site that is not one of the shops. */
          product: z.boolean().optional(),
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
          const { isOpenWebPage, shopOfUrl } = await import("@/services/products/shopPage");
          const shop = shopOfUrl(input.url);
          if (!shop && !(input.product && isOpenWebPage(input.url))) return { status: "not_product" as const, ...none };
          const { shopPageProductName } = await import("@/services/products/shopPageLabel");
          const name = shopPageProductName(input.name);
          const brand = (input.brand ?? "").trim();
          const { onlineLabel } = await import("@/services/products/shopOnlineLabel.server");
          // An early ask answers at once from a kept label; before a search is paid for, a product
          // Sláinte already holds by this name is left to the phone's own name lookup.
          const held = async () => {
            if (name.length < 4) return false;
            const { findByName } = await import("@/services/products/shopNameMatch.server");
            return (await findByName({ name, brand })).product !== null;
          };
          const read = await onlineLabel({ name, brand, shop }, input.early ? held : undefined);
          if (!read) return { status: "unscored" as const, ...none };
          const { scoreShopPage } = await import("@/services/products/shopPageScore.server");
          const country = (request.headers.get("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
          // A page that names no brand takes the one the found label states, so the score here and
          // the product kept in the catalogue are worked out from the same details.
          const maker = brand || read.brand || "";
          const scored = await scoreShopPage({ url: input.url, name, ...(maker ? { brand: maker } : {}), product: true, read }, country);
          // Only a shop's page adds a product to the catalogue; any other site scores for this shopper alone.
          if (shop && scored.status === "scored" && scored.basis === "page") {
            // Kept in the catalogue under a "label-" key until its barcode is known. Best effort:
            // the shopper's score never depends on it.
            const { keepOnlineProduct } = await import("@/services/products/shopOnlineProduct.server");
            await keepOnlineProduct({ name, brand: maker, read }).catch((error) => {
              console.error("[slainte] online product not kept", error);
            });
          }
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
