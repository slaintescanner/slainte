import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { PhoneProduct } from "@/lib/api-schemas/product";

// The phone scanner's lookup: the same public catalogue read the product page uses.
export const Route = createFileRoute("/api/public/app/product/$barcode")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getProduct",
        public: true,
        input: z.object({ barcode: z.string() }),
        output: z.object({ product: PhoneProduct.nullable(), reason: z.enum(["not_found", "network_error"]).nullable() }),
        handler: async ({ input }) => {
          const raw = input.barcode.trim();
          const barcode = /^label-[a-z0-9-]{3,80}$/.test(raw) ? raw : raw.replace(/\D/g, "");
          if (!barcode.startsWith("label-") && (barcode.length < 6 || barcode.length > 14)) {
            throw apiError(400, "Barcode must be 6 to 14 digits");
          }
          const { lookupProduct } = await import("@/services/products/lookup.server");
          const { toPhoneProduct } = await import("@/services/products/phoneProduct.server");
          const result = await lookupProduct({ barcode });
          if (!result.found) return { product: null, reason: result.reason };
          return { product: toPhoneProduct(result.product), reason: null };
        },
      }),
    ),
  },
});
