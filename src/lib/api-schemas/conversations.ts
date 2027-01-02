import { z } from "zod/v4";

/** A saved conversation with the agent, as the phone lists it. Installed builds depend on this: change additively. */
export const AssistantConversation = z.object({
  id: z.string(),
  title: z.string(),
  pinned: z.boolean(),
  archived: z.boolean(),
  /** When the last message was written; null while nothing has been asked in it. */
  lastMessageAt: z.string().nullable(),
  createdAt: z.string(),
});
