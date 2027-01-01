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

/** One line of "What's inside". `concern` is none, low, moderate or high; anything else reads as neutral. */
const BreakdownRow = z.object({
  key: z.string(),
  label: z.string(),
  icon: z.string(),
  value: z.string(),
  verdict: z.string(),
  concern: z.string(),
  daily: z.string().nullable(),
  note: z.string().nullable(),
});

/** One way to read the label: per 100 g, per serving, or the whole can. */
const BreakdownView = z.object({
  key: z.string(),
  label: z.string(),
  note: z.string().nullable(),
  macros: z.array(z.object({ key: z.string(), label: z.string(), value: z.string().nullable() })),
  good: z.array(BreakdownRow),
  watch: z.array(BreakdownRow),
});

/** One additive explained: what it is called, what it does in the food and how much attention it deserves. */
const AdditiveNote = z.object({
  name: z.string(),
  concern: z.string(),
  level: z.string(),
  role: z.string().nullable(),
  explanation: z.string(),
  notes: z.array(z.string()),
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
  /** Food only: macros and the good and watch-out rows, as the product page shows them. */
  breakdown: z
    .object({
      opens: z.string(),
      views: z.array(BreakdownView),
      additives: BreakdownRow.nullable(),
      /** Every additive on the label, most attention first, in plain words. Absent on copies kept from before it existed. */
      additiveList: z.array(AdditiveNote).optional(),
    })
    .nullable(),
  /** Care and supplements: how many ingredients sit at each risk level. */
  tally: z.object({ total: z.number(), rows: z.array(z.object({ label: z.string(), concern: z.string(), count: z.number() })) }).nullable(),
  /** The scorer's own reasons, under the page's "Why this score is ..." heading. */
  why: z.object({ title: z.string(), reasons: z.array(z.string()) }).nullable(),
});

export const Swap = ProductCard.extend({
  gain: z.number(),
  reasons: z.array(z.string()),
  cautions: z.array(z.string()),
});

/** One Better Swap as the product page and the alternatives list show it. */
export const SwapCard = Swap.extend({ irish: z.boolean() });

/** One row of a signed-in person's scan history. */
export const ScanRow = ProductCard.extend({
  id: z.string(),
  irish: z.boolean(),
  oneLiner: z.string().nullable(),
  scannedAt: z.string(),
});
