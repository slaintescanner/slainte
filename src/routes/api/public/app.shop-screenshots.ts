import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";
import { Band, SwapCard } from "@/lib/api-schemas/product";

// For a shop product page Sláinte could not score by itself: the shopper sends one to three
// screenshots of the page showing the product's name, ingredients and nutrition. They go through
// the same label reader as a scanned pack and the same shop scorer as the page's own text.
// Signed-in callers only. The screenshots are thrown away after reading. When they name the same
// product as the page and the shop itself confirms that page's name, the label is kept for the page,
// so the next shopper sees the score at once. Otherwise only this shopper gets the score.
// Screenshots that plainly name another product score nothing.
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
        handler: async ({ input, request, supabase, userId }) => {
          // The screenshots go to an outside AI reader only when the person has turned that on in Settings.
          const { requireAiConsent } = await import("@/services/aiConsent.server");
          await requireAiConsent(supabase, userId, "shop_screenshots");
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
          // Asked together, so a shop that is slow to answer costs no extra wait.
          const [confirmedName, read] = await Promise.all([confirmedShopPageName(input.url), readLabelImages(input.images)]);
          if (!read.ok) return { status: "unread" as const, message: read.message, ...none };

          const { shopPageProductName } = await import("@/services/products/shopPageLabel");
          const { screenshotGapMessage, screenshotIdentity, screenshotLabel } = await import("@/services/products/shopScreenshots");
          const shotBrand = (read.label.brand ?? "").trim();
          // Shops often refuse the server, so the shopper's own score never depends on that answer;
          // only a label the shop's own page confirms is kept for other shoppers.
          const identity = screenshotIdentity({
            confirmed: confirmedName ? shopPageProductName(confirmedName) : null,
            phone: shopPageProductName(input.name ?? ""),
            shotName: (read.label.productName ?? "").trim(),
            shotBrand,
          });
          if (!identity.ok) return { status: "unscored" as const, message: identity.message, ...none };
          const name = identity.name;
          const aligned = identity.keep;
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
                const { membershipFor } = await import("@/services/membership.server");
                // The first label kept for a page stays; only the owner's screenshots replace it.
                const { isAdmin } = await membershipFor(supabase, userId);
                await keepShopLabel(
                  input.url,
                  { name, brand: brand || null, ingredients: label.ingredients, nutriments: label.nutriments },
                  userId,
                  isAdmin,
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
