import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// For a shop product page Sláinte could not score by itself: the shopper sends one to three
// screenshots of the page showing the product's name, ingredients and nutrition. They go through
// the same label reader as a scanned pack and the same shop scorer as the page's own text.
// Signed-in callers only. The screenshots are read and thrown away: nothing is stored.
export const Route = createFileRoute("/api/public/app/shop-screenshots")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "scoreShopScreenshots",
        input: z.object({
          url: z.string().max(2000),
          /** The name the page gives the product, when the phone has read one. */
          name: z.string().max(400).optional(),
          brand: z.string().max(200).optional(),
          /** Image data URLs. */
          images: z.array(z.string().startsWith("data:image/").max(6_000_000)).min(1).max(3),
        }),
        output: z.object({
          status: z.enum(["scored", "unscored", "unread"]),
          /** Why there is no score, in words for the person. */
          message: z.string().nullable(),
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
          const { readLabelImages } = await import("@/services/products/labelRead.server");
          const read = await readLabelImages(input.images);
          if (!read.ok) return { status: "unread" as const, message: read.message, ...none };

          const { shopPageProductName } = await import("@/services/products/shopPageLabel");
          const { screenshotGapMessage, screenshotLabel } = await import("@/services/products/shopScreenshots");
          // The page's own name comes first; a page that gave none is named by the screenshots.
          const name = shopPageProductName(input.name ?? "") || (read.label.productName ?? "").trim();
          if (name.length < 2) {
            return {
              status: "unscored" as const,
              message: "Sláinte could not see the product's name. Add a screenshot that shows it.",
              ...none,
            };
          }
          const brand = (input.brand ?? "").trim() || (read.label.brand ?? "").trim();
          const label = screenshotLabel(read.label);

          const { scoreShopPage } = await import("@/services/products/shopPageScore.server");
          const country = (request.headers.get("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
          const scored = await scoreShopPage({ url: input.url, name, ...(brand ? { brand } : {}), product: true, read: label }, country);
          if (scored.status === "scored") {
            return {
              status: "scored" as const,
              message: null,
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
          }
          return {
            status: "unscored" as const,
            message:
              scored.status === "not_product"
                ? "Sláinte can only score products on a shop's own website."
                : screenshotGapMessage(label),
            ...none,
            name,
          };
        },
      }),
    ),
  },
});
