import { z } from "zod";

export const productJsonSchema = z.object({
  barcode: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  category: z.string().nullable(),
  ingredients: z.string().nullable(),
  nutritionPer100g: z.object({
    energyKcal: z.number().nullable(),
    fat: z.number().nullable(),
    saturatedFat: z.number().nullable(),
    carbohydrates: z.number().nullable(),
    sugars: z.number().nullable(),
    fibre: z.number().nullable(),
    protein: z.number().nullable(),
    salt: z.number().nullable(),
  }),
  score: z.number().nullable(),
  band: z.enum(["Excellent", "Good", "Poor", "Bad"]).nullable(),
  summary: z.string().nullable(),
  irish: z.boolean(),
  dataWarnings: z.array(z.string()),
});

export const scanJsonSchema = z.object({
  id: z.string(),
  barcode: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  scannedAt: z.string(),
  score: z.number().nullable(),
  band: z.enum(["Excellent", "Good", "Poor", "Bad"]).nullable(),
});
