import { createFileRoute } from "@tanstack/react-router";

import { eventAccounts } from "@/services/applePurchase";

// RevenueCat's notice that an Apple purchase was made, refunded or moved to another account. The
// notice is only a nudge: what the account owns is always asked of RevenueCat again.
export const Route = createFileRoute("/api/public/payments/apple")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["REVENUECAT_WEBHOOK_SECRET"];
        if (!secret) return new Response("Not set up", { status: 503 });
        const body = await request.text();
        const { revenueCatSigned, syncApplePurchases } = await import("@/services/applePurchase.server");
        if (!revenueCatSigned(body, request.headers.get("x-revenuecat-webhook-signature"), secret)) {
          return new Response("Invalid signature", { status: 401 });
        }
        let event: unknown = null;
        try {
          event = (JSON.parse(body) as { event?: unknown }).event;
        } catch {
          return new Response("Unreadable", { status: 400 });
        }
        if ((event as { type?: unknown } | null)?.type === "TEST") return Response.json({ received: true });
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          for (const userId of eventAccounts(event)) {
            // A deleted account keeps no membership, and a retry would not bring it back.
            const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
            if (error && error.status !== 404) throw error;
            if (data.user) await syncApplePurchases(userId);
          }
          return Response.json({ received: true });
        } catch (error) {
          console.error("[slainte] Apple purchase notice failed", error);
          // RevenueCat sends it again.
          return new Response("Try again", { status: 500 });
        }
      },
    },
  },
});
