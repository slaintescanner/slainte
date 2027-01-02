/**
 * Reads a photo of a pack label into structured product data. This is the last
 * resort when no database carries the ingredient list or nutrition panel, and
 * it is always confirmed by the person who took the photo before it is saved.
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { ProductLookupResult } from "./types";
import { labelDataSchema } from "./labelData";
import { readLabelImages } from "./labelRead.server";

const readSchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  /** Data URLs of the label photos, ingredients panel and nutrition panel. */
  images: z.array(z.string().startsWith("data:image/")).min(1).max(3),
});

export type { LabelData } from "./labelData";

/** Sends the photos to the vision model and returns the parsed label for review. */
export const readLabelPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => readSchema.parse(input))
  .handler(async ({ data }) => readLabelImages(data.images));

const saveSchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  label: labelDataSchema,
});

/** Saves the confirmed label data against the barcode so every later scan has it. */
export const saveLabelData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }): Promise<ProductLookupResult> => {
    const { saveLabelRecord } = await import("./saveLabel.server");
    const { membershipFor } = await import("@/services/membership.server");
    // Only the owner may replace label details already on file; everyone else fills what is missing.
    const { isAdmin } = await membershipFor(context.supabase, context.userId);
    return saveLabelRecord(data.barcode, data.label, isAdmin);
  });
