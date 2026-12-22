import { z } from "zod/v4";

import { Band } from "./product";

/** Shapes the phone app reads for the agent and its shopping list. Installed builds depend on these: change additively. */
export const AssistantMessage = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  text: z.string(),
  /** Set on a reply that saved a shopping list: the shop and how many products wait to be added there. */
  list: z.object({ shop: z.string(), shopName: z.string(), count: z.number() }).nullable(),
  at: z.string(),
});

export const ShoppingItem = z.object({
  id: z.string(),
  shop: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  score: z.number().nullable(),
  band: Band.nullable(),
  imageUrl: z.string().nullable(),
  /** The product's own page in that shop. */
  url: z.string(),
  status: z.enum(["pending", "added", "failed"]),
});
