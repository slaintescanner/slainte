import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { Band, ScanRow } from "@/lib/api-schemas/product";

// The signed-in person's scan history: the same rows and scores as the site's dashboard.
export const Route = createFileRoute("/api/public/app/scans")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyScans",
        output: z.object({ scans: z.array(ScanRow) }),
        handler: async ({ supabase }) => {
          const { listScansFor } = await import("@/services/products/scans.server");
          const { shortProductName } = await import("@/services/products/displayName");
          const { isIrishProduct } = await import("@/services/products/irish");
          const rows = await listScansFor(supabase);
          return {
            scans: rows.map((r) => {
              const band = Band.safeParse(r.band);
              return {
                id: r.id,
                barcode: r.barcode,
                name: shortProductName({ barcode: r.barcode, name: r.productName, brand: r.brand }) || r.productName,
                brand: r.brand ?? null,
                imageUrl: r.imageUrl?.startsWith("https://") ? r.imageUrl : null,
                score: r.score ?? null,
                band: band.success ? band.data : null,
                irish: isIrishProduct(r),
                oneLiner: r.oneLiner ?? null,
                scannedAt: r.createdAt,
              };
            }),
          };
        },
      }),
      apiPost({
        name: "saveMyScan",
        input: z.object({
          barcode: z.string().trim().min(6).max(90),
          /** When the phone scanned it, for a scan made with no signal and sent later. */
          scannedAt: z.iso.datetime({ offset: true }).optional(),
        }),
        output: z.object({ saved: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { saveScanFor } = await import("@/services/products/scans.server");
          const result = await saveScanFor(supabase, userId, input.barcode, input.scannedAt);
          return { saved: result.ok };
        },
      }),
    ),
  },
});
