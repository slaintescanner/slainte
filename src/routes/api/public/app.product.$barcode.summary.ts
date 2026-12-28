import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiPost } from "@/lib/api-route";

// Writes a product's summary the first time a signed-in person opens it, then serves the saved line.
export const Route = createFileRoute("/api/public/app/product/$barcode/summary")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "writeProductSummary",
        input: z.object({ barcode: z.string() }),
        output: z.object({ summary: z.string().nullable() }),
        handler: async ({ input }) => {
          const barcode = input.barcode.trim();
          if (!/^(?:\d{6,14}|label-[a-z0-9-]{3,80})$/.test(barcode)) return { summary: null };
          const { ensureProductSummary } = await import("@/services/products/productSummary.server");
          return { summary: await ensureProductSummary(barcode) };
        },
      }),
    ),
  },
});
