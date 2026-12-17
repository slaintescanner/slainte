import { z } from "zod/v4";

/** Shapes the phone app reads. Installed builds depend on these: change additively. */
export const Band = z.enum(["Excellent", "Good", "Poor", "Bad"]);

export const ProductCard = z.object({
  barcode: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  imageUrl: z.string().nullable(),
  score: z.number().nullable(),
  band: Band.nullable(),
});

export const PhoneProduct = ProductCard.extend({
  kind: z.enum(["food", "care", "supplement"]),
  headline: z.string().nullable(),
  summary: z.string().nullable(),
  irish: z.boolean(),
  servingSize: z.string().nullable(),
  nutritionPer100: z.array(z.object({ label: z.string(), value: z.number(), unit: z.string() })),
  flagged: z.array(z.object({ name: z.string(), concern: z.enum(["low", "moderate", "high"]), note: z.string() })),
  ingredients: z.string().nullable(),
  webUrl: z.string(),
});

export const Swap = ProductCard.extend({
  gain: z.number(),
  reasons: z.array(z.string()),
  cautions: z.array(z.string()),
});
