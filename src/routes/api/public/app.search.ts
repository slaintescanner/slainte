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
          const { isShelfWord } = await import("@/services/products/shopNameMatch");
          const typed = [...new Set(term.toLowerCase().split(" ").filter((w) => w.length >= 3 && !STOP_WORDS.has(w)))];
          // A name copied from a shop ends in shelf words ("Sharing Bag Crisps") no pack record carries.
          const telling = typed.filter((w) => !isShelfWord(w));
          const words = telling.length >= 2 ? telling : typed;
          const find = (list: string[]) => {
            let q = supabaseAdmin.from("products").select(PRODUCT_COLUMNS);
            for (const w of list) q = q.or(`name.ilike.%${w}%,brand.ilike.%${w}%`);
            return q.order("name", { ascending: true }).order("barcode").limit(25);
          };
          let { data, error } = await find(words.length ? words.slice(0, 6) : [term]);
          // Every word together found nothing: the three most telling words usually still name it.
          if (!error && (data ?? []).length === 0 && words.length > 3) {
            ({ data, error } = await find([...words].sort((a, b) => b.length - a.length).slice(0, 3)));
          }
          if (error) throw error;
          // Sorting by name alone buried a brand behind names that start with a digit, so the brand's own
          // products are asked for as well and put first.
          const { searchRank } = await import("@/services/products/searchRank");
          const brandWords = [term, ...typed].slice(0, 4);
          let own = supabaseAdmin.from("products").select(PRODUCT_COLUMNS).or(brandWords.map((w) => `brand.ilike.${w}`).join(","));
          for (const w of words.slice(0, 6)) own = own.or(`name.ilike.%${w}%,brand.ilike.%${w}%`);
          const branded = await own.order("name", { ascending: true }).order("barcode").limit(25);
          const seen = new Set<string>();
          const products = [...(branded.data ?? []), ...(data ?? [])]
            .filter((row) => !seen.has(row.barcode) && !!seen.add(row.barcode))
            .map((row) => rowToProduct(row as never))
            .filter((p) => !isPetFood(p))
            .map(toProductCard)
            .map((card, index) => ({ card, index, rank: searchRank(card, term) }))
            .sort((x, y) => x.rank - y.rank || x.index - y.index)
            .slice(0, 25)
            .map((x) => x.card);
          return { products };
        },
      }),
    ),
  },
});
