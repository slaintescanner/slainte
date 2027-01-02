import { z } from "zod/v4";

import { AgentBlock } from "./agent-blocks";
import { Band } from "./product";

/** Shapes the phone app reads for the agent and its shopping list. Installed builds depend on these: change additively. */
export const AssistantMessage = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  text: z.string(),
  /** Set on a reply that saved a shopping list: the shop and how many products wait to be added there. */
  list: z.object({ shop: z.string(), shopName: z.string(), count: z.number() }).nullable(),
  at: z.string(),
  /** Cards shown under the text: a recipe, a workout or products. */
  blocks: z.array(AgentBlock).optional(),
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
  /** The aisle the item is in, as shown: "Fruit and veg". Items arrive in aisle order. */
  section: z.string().nullable(),
  /** How much to get, such as "500 g". */
  amount: z.string().nullable(),
});

/** Step counts the phone reads from its own sensor and sends with a message so the agent can answer about them. Never stored. */
export const AssistantSteps = z.object({
  goal: z.number().min(0).max(100000),
  days: z.array(z.object({ day: z.string().max(10), steps: z.number().min(0).max(200000) })).max(7),
});
