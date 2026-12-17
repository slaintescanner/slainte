import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { ProductCard } from "@/lib/api-schemas/product";

const STOP_WORDS = new Set(["with", "and", "the", "for", "pack"]);

// Name and brand search over the public catalogue, for the phone app.
export const Route = createFileRoute("/api/public/app/search")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "searchProducts",
        public: true,
        input: z.object({ query: z.string().trim().min(2).max(80) }),
        output: z.object({ products: z.array(ProductCard) }),
        handler: async ({ input }) => {
          const term = input.query.replace(/[%_,"().\\]/g, " ").replace(/\s+/g, " ").trim();
          if (term.length < 2) return { products: [] };
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { rowToProduct, PRODUCT_COLUMNS } = await import("@/services/products/productRow");
          const { isPetFood } = await import("@/services/products/petFood");
          const { toProductCard } = await import("@/services/products/phoneProduct.server");
          const words = [...new Set(term.toLowerCase().split(" ").filter((w) => w.length >= 3 && !STOP_WORDS.has(w)))];
          let q = supabaseAdmin.from("products").select(PRODUCT_COLUMNS);
          for (const w of words.length ? words.slice(0, 6) : [term]) q = q.or(`name.ilike.%${w}%,brand.ilike.%${w}%`);
          const { data, error } = await q.order("name", { ascending: true }).order("barcode").limit(25);
          if (error) throw error;
          const products = (data ?? [])
            .map((row) => rowToProduct(row as never))
            .filter((p) => !isPetFood(p))
            .map(toProductCard);
          return { products };
        },
      }),
    ),
  },
});
