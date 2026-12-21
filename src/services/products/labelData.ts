/** What a label photo can tell us. Shared by the web label reader and the phone's label photo step. */
import { z } from "zod";

export const labelDataSchema = z.object({
  productName: z.string().trim().max(160).optional().nullable(),
  brand: z.string().trim().max(120).optional().nullable(),
  ingredientsText: z.string().trim().max(4000).optional().nullable(),
  allergensContains: z.array(z.string().trim().max(60)).max(20).optional().nullable(),
  allergensTraces: z.array(z.string().trim().max(60)).max(20).optional().nullable(),
  servingSize: z.string().trim().max(60).optional().nullable(),
  per100g: z
    .object({
      energyKcal: z.number().optional().nullable(),
      fat: z.number().optional().nullable(),
      saturatedFat: z.number().optional().nullable(),
      carbohydrate: z.number().optional().nullable(),
      sugars: z.number().optional().nullable(),
      fibre: z.number().optional().nullable(),
      protein: z.number().optional().nullable(),
      salt: z.number().optional().nullable(),
    })
    .optional()
    .nullable(),
});

export type LabelData = z.infer<typeof labelDataSchema>;
