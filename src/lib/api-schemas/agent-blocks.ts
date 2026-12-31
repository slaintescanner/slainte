import { z } from "zod/v4";

import { Band } from "./product";
import { WorkoutPlan } from "./training";

/**
 * The cards an agent reply can carry under its text. The server builds each one from tool results
 * and its own sums; the phone and the site only lay them out. Installed builds skip a type they do
 * not know, so add types, never reshape one.
 */
export const RecipeBlock = z.object({
  type: z.literal("recipe"),
  title: z.string(),
  minutes: z.number(),
  servings: z.number(),
  /** `quantity` is for the stated servings, so a card can scale it; null for "to taste" items. */
  ingredients: z.array(z.object({ name: z.string(), quantity: z.number().nullable(), unit: z.string() })),
  steps: z.array(z.string()),
  /** Worked out by the server from the ingredient weights. Always an estimate. */
  perServing: z.object({ kcal: z.number(), protein: z.number(), carbs: z.number(), fat: z.number() }),
  source: z.object({ name: z.string(), url: z.string() }).nullable(),
});

export const WorkoutBlock = z.object({ type: z.literal("workout"), plan: WorkoutPlan });

export const ProductsBlock = z.object({
  type: z.literal("products"),
  items: z.array(
    z.object({
      barcode: z.string(),
      name: z.string(),
      brand: z.string().nullable(),
      score: z.number().nullable(),
      band: Band.nullable(),
      imageUrl: z.string().nullable(),
      /** Label figures per 100 g, such as "Fibre 6.5 g". */
      facts: z.array(z.string()),
    }),
  ),
});

export const AgentBlock = z.discriminatedUnion("type", [RecipeBlock, WorkoutBlock, ProductsBlock]);
export type AgentBlock = z.infer<typeof AgentBlock>;
