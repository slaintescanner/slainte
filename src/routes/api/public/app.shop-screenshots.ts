import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// For a shop product page Sláinte could not score by itself: the shopper sends one to three
// screenshots of the page showing the product's name, ingredients and nutrition. They go through
// the same label reader as a scanned pack and the same shop scorer as the page's own text.
// Signed-in callers only. The screenshots are thrown away after reading. When they name the same
// product as the page, the label they showed is kept for that page, so the next shopper sees the
// score at once. Screenshots of another product, or with no name on them, score nothing.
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
        handler: async ({ input, request, userId }) => {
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
          const { confirmedShopPageName } = await import("@/services/products/shopPageIdentity.server");
          const confirmedName = await confirmedShopPageName(input.url);
          if (!confirmedName) return {
            status: "unscored" as const,
            message: "Sláinte could not confirm the product name on the shop's page. Nothing was scored or saved. Try again later.",
            ...none,
          };
          const read = await readLabelImages(input.images);
          if (!read.ok) return { status: "unread" as const, message: read.message, ...none };

          const { shopPageProductName } = await import("@/services/products/shopPageLabel");
          const { screenshotGapMessage, screenshotLabel, screenshotsNamePage } = await import("@/services/products/shopScreenshots");
          const pageName = shopPageProductName(confirmedName);
          const shotName = (read.label.productName ?? "").trim();
          const shotBrand = (read.label.brand ?? "").trim();
          if (shotName.length < 2) {
            return {
              status: "unscored" as const,
              message: "Sláinte could not see the product's name in those. Add a screenshot that shows the name too.",
              ...none,
            };
          }
          // The screenshots must be of the product this page sells, or nothing is scored or kept.
          const aligned =
            pageName.length >= 2 &&
            screenshotsNamePage({ name: pageName }, { name: shotName, brand: shotBrand });
          if (!aligned) {
            return {
              status: "unscored" as const,
              message: "Those screenshots look like a different product from the one on this page. Add screenshots of this product.",
              ...none,
            };
          }
          // Only the independently confirmed page identity is used for scoring and storage.
          const name = pageName;
          const brand = shotBrand;
          const label = screenshotLabel(read.label);

          const { scoreShopPage } = await import("@/services/products/shopPageScore.server");
          const country = (request.headers.get("cf-ipcountry") ?? "IE").toUpperCase() === "GB" ? "GB" : "IE";
          const scored = await scoreShopPage({ url: input.url, name, ...(brand ? { brand } : {}), product: true, read: label }, country);
          if (scored.status === "scored") {
            if (aligned) {
              // Kept for the page, so the next shopper is not asked for screenshots. Best effort.
              try {
                const { keepShopLabel } = await import("@/services/products/shopPageLabels.server");
                await keepShopLabel(
                  input.url,
                  { name, brand: brand || null, ingredients: label.ingredients, nutriments: label.nutriments },
                  userId,
                );
              } catch {
                // The score matters more than the note.
              }
            }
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
