import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { PhoneProduct } from "@/lib/api-schemas/product";

// For a barcode with no label, or a product on file that cannot be scored yet: the phone sends the front and one to three label photos, Sláinte reads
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
          /** The front of the pack: read for the name and brand, and kept as the product photo when none is on file. */
          front: z.string().startsWith("data:image/").max(6_000_000).optional(),
        }),
        output: z.object({
          status: z.enum(["saved", "unread"]),
          /** Why nothing was saved, or why what was saved still has no score, in words for the person. */
          message: z.string().nullable(),
          product: PhoneProduct.nullable(),
        }),
        handler: async ({ input, supabase, userId }) => {
          const barcode = input.barcode.replace(/\D/g, "");
          if (barcode.length < 6 || barcode.length > 14) throw apiError(400, "Barcode must be 6 to 14 digits");
          // The photos go to an outside AI reader only when the person has turned that on in Settings.
          const { requireAiConsent } = await import("@/services/aiConsent.server");
          await requireAiConsent(supabase, userId, "label_photos");

          const { readLabelImages } = await import("@/services/products/labelRead.server");
          const read = await readLabelImages(input.front ? [input.front, ...input.images] : input.images);
          if (!read.ok) return { status: "unread" as const, message: read.message, product: null };

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const existing = await supabaseAdmin.from("products").select("barcode, image_url").eq("barcode", barcode).maybeSingle();

          // Only the owner may replace label details already on file; everyone else fills what is missing.
          const { membershipFor } = await import("@/services/membership.server");
          const { isAdmin } = await membershipFor(supabase, userId);

          let fallback;
          if (existing.data) {
            // Already known but missing label details: fill the gaps and keep its name and photo.
            const { saveLabelRecord } = await import("@/services/products/saveLabel.server");
            const saved = await saveLabelRecord(barcode, read.label, isAdmin);
            fallback = saved.found ? saved.product : null;
          } else {
            const { labelSubmission } = await import("@/services/products/labelSubmission");
            const { submitProductRecord } = await import("@/services/products/submitProduct.server");
            const saved = await submitProductRecord(labelSubmission(barcode, read.label), isAdmin);
            if (!saved.found) {
              return { status: "unread" as const, message: "Sláinte does not score this kind of product.", product: null };
            }
            fallback = saved.product;
            // Allergens, traces and the serving the label declared are kept for a new barcode too.
            const { labelDeclarations } = await import("@/services/products/labelSubmission");
            const declared = labelDeclarations(barcode, read.label);
            if (declared) {
              try {
                const { ingestProductRecord } = await import("@/services/products/ingest.server");
                await ingestProductRecord({
                  scannedCode: barcode,
                  raw: declared,
                  source: "label_photo",
                  sourceUrl: `https://tryslainte.ie/product/${barcode}`,
                  apiVersion: "label_photo_v1",
                  fallbackName: saved.product.name,
                  fieldSources: { allergens: "label_photo" },
                  sourcesUsed: ["label_photo"],
                });
              } catch (layerError) {
                // The scored product is already saved; the declarations can be photographed again.
                console.error("[slainte] label declarations write failed", layerError);
              }
            }
          }

          // The front photo becomes the product photo only when the product has none.
          if (input.front && !existing.data?.image_url) {
            const { storePackPhoto } = await import("@/services/products/packPhoto.server");
            const url = await storePackPhoto(barcode, input.front);
            if (url) await supabaseAdmin.from("products").update({ image_url: url }).eq("barcode", barcode);
          }

          // A pack photographed now is a fresh scan, so an older row gets the label-led line at once.
          await supabaseAdmin.from("products").update({ last_scanned_at: new Date().toISOString() }).eq("barcode", barcode);

          // Read back the way every later scan will, so the phone shows exactly what was kept.
          const { lookupProduct } = await import("@/services/products/lookup.server");
          const { toPhoneProduct } = await import("@/services/products/phoneProduct.server");
          const stored = await lookupProduct({ barcode });
          const product = stored.found ? toPhoneProduct(stored.product) : fallback ? toPhoneProduct(fallback) : null;
          if (!product) return { status: "unread" as const, message: "That label could not be saved. Please try again.", product: null };
          // Saved but still unscored: say which part of the label is missing, so the next photo can fix it.
          const { labelGapMessage } = await import("@/services/products/labelGaps");
          return { status: "saved" as const, message: labelGapMessage(product), product };
        },
      }),
    ),
  },
});
