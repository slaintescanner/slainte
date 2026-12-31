import { createFileRoute } from "@tanstack/react-router";

// Public: the same three swaps every visitor sees on a product page. Read only.
export const Route = createFileRoute("/api/public/swaps/$barcode")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        if (!/^\d{6,14}$/.test(params.barcode)) return Response.json({ swaps: [] }, { status: 400 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { findSwaps } = await import("@/services/recommend/swaps.server");
        // limit defaults to the 3 a product page shows; the assistant may ask for
        // up to 20 of the same ranked picks so it can apply shopper filters.
        const asked = Number(new URL(request.url).searchParams.get("limit") ?? "3");
        const limit = Number.isFinite(asked) ? Math.min(20, Math.max(1, Math.trunc(asked))) : 3;
        // Open to everyone, so it only reads: nothing is saved for a caller who is not signed in.
        const result = await findSwaps(supabaseAdmin, params.barcode, limit, "IE", null, false);
        const swaps = result.swaps.slice(0, limit).map((s) => ({
          barcode: s.barcode, name: s.name, brand: s.brand, score: s.score, band: s.band,
          reasons: s.reasons.slice(0, 2), cautions: s.cautions ?? [],
        }));
        return Response.json({ swaps, status: result.status, shelf: result.shelf, original: result.original }, { headers: { "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});
