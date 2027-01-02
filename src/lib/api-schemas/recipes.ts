import { z } from "zod/v4";

import { RecipeBlock } from "./agent-blocks";

/** A recipe in a member's recipe book, as the phone reads it: the agent's recipe card plus when it was kept. */
export const SavedRecipe = RecipeBlock.omit({ type: true }).extend({ id: z.string(), savedAt: z.string() });

/** A recipe the phone asks to keep. Held to the sizes an agent card can have, so a book cannot be filled with anything else. */
export const RecipeToSave = z.object({
  title: z.string().trim().min(1).max(80),
  minutes: z.number().min(1).max(600),
  servings: z.number().min(1).max(12),
  ingredients: z
    .array(z.object({ name: z.string().trim().min(1).max(80), quantity: z.number().min(0).max(100000).nullable(), unit: z.string().max(12) }))
    .min(1)
    .max(30),
  steps: z.array(z.string().trim().min(1).max(400)).min(1).max(10),
  perServing: z.object({ kcal: z.number().min(0).max(20000), protein: z.number().min(0).max(2000), carbs: z.number().min(0).max(2000), fat: z.number().min(0).max(2000) }),
  source: z.object({ name: z.string().trim().min(1).max(120), url: z.string().max(300).regex(/^https:\/\//) }).nullable(),
});
