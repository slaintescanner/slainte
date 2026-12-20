import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

// The phone's shop browser asks which catalogue product a retailer page is. Public catalogue
// data only; a page with no saved link answers null, so the app never shows a guessed score.
export const Route = createFileRoute("/api/public/app/shop-page")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getShopPage",
        public: true,
        input: z.object({ url: z.string().max(2000) }),
        output: z.object({ barcode: z.string().nullable() }),
        handler: async ({ input }) => {
          const { barcodeForShopPage } = await import("@/services/products/shopPage.server");
          return { barcode: await barcodeForShopPage(input.url) };
        },
      }),
    ),
  },
});
