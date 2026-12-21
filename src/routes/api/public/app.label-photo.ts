import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { PhoneProduct } from "@/lib/api-schemas/product";

// For a barcode no source carries: the phone sends one to three photos of the pack, Sláinte reads
// the label printed in them, saves it against the barcode and answers with the scored product.
// Signed-in callers only, the same reader and the same save as the web's "Read it off the pack".
export const Route = createFileRoute("/api/public/app/label-photo")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "scoreLabelPhotos",
        input: z.object({
          barcode: z.string().max(40),
          /** JPEG data URLs: the ingredients, the nutrition table, and optionally the front of the pack. */
          images: z.array(z.string().startsWith("data:image/").max(6_000_000)).min(1).max(3),
        }),
        output: z.object({
          status: z.enum(["saved", "unread"]),
          /** Why nothing was saved, in words for the person. */
          message: z.string().nullable(),
          product: PhoneProduct.nullable(),
        }),
        handler: async ({ input }) => {
          const barcode = input.barcode.replace(/\D/g, "");
          if (barcode.length < 6 || barcode.length > 14) throw apiError(400, "Barcode must be 6 to 14 digits");

          const { readLabelImages } = await import("@/services/products/labelRead.server");
          const read = await readLabelImages(input.images);
          if (!read.ok) return { status: "unread" as const, message: read.message, product: null };

          const { labelSubmission } = await import("@/services/products/labelSubmission");
          const { submitProductRecord } = await import("@/services/products/submitProduct.server");
          const saved = await submitProductRecord(labelSubmission(barcode, read.label));
          if (!saved.found) {
            return { status: "unread" as const, message: "Sláinte does not score this kind of product.", product: null };
          }

          // Read back the way every later scan will, so the phone shows exactly what was kept.
          const { lookupProduct } = await import("@/services/products/lookup.server");
          const { toPhoneProduct } = await import("@/services/products/phoneProduct.server");
          const stored = await lookupProduct({ barcode });
          return { status: "saved" as const, message: null, product: toPhoneProduct(stored.found ? stored.product : saved.product) };
        },
      }),
    ),
  },
});
