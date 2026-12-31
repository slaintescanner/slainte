import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { APPLE_LIFETIME_PRODUCT } from "@/lib/apple-offer";

// The lifetime launch offer on the iPhone. Apple takes the payment; the server then asks RevenueCat
// what the account owns, so the phone never decides who is a member.
export const Route = createFileRoute("/api/public/app/lifetime")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getLifetimeOffer",
        output: z.object({
          /** open: can be bought. owned: already a lifetime member. sold_out: every place is gone. closed: buying is not open to this account. */
          status: z.enum(["open", "owned", "sold_out", "closed"]),
          productId: z.string(),
          /** RevenueCat's public key for the iPhone app: it can start a purchase and nothing else. */
          storeKey: z.string().nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const { lifetimePlacesOpen, membershipFor } = await import("@/services/membership.server");
          const { applePurchaseOpenFor } = await import("@/services/applePurchase.server");
          const storeKey = process.env["REVENUECAT_IOS_PUBLIC_KEY"] ?? null;
          const offer = { productId: APPLE_LIFETIME_PRODUCT, storeKey };
          const membership = await membershipFor(supabase, userId);
          if (membership.isMember && membership.plan === "lifetime") return { status: "owned" as const, ...offer };
          // Buying stays shut until the server's own setting opens it for this account. The key still goes
          // out so Restore Purchases can find a purchase that was already made.
          if (!applePurchaseOpenFor(userId)) return { status: "closed" as const, ...offer };
          return { status: (await lifetimePlacesOpen()) > 0 ? ("open" as const) : ("sold_out" as const), ...offer };
        },
      }),
      apiPost({
        name: "confirmApplePurchase",
        output: z.object({ isMember: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          const { ApplePurchaseUnavailable, syncApplePurchases } = await import("@/services/applePurchase.server");
          const { membershipFor } = await import("@/services/membership.server");
          try {
            await syncApplePurchases(userId);
          } catch (error) {
            if (error instanceof ApplePurchaseUnavailable) throw apiError(503, "The purchase could not be checked");
            throw error;
          }
          return { isMember: (await membershipFor(supabase, userId)).isMember };
        },
      }),
    ),
  },
});
