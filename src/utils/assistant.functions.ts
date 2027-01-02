import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { AssistantReply } from "@/services/assistant/assistant.server";

export type { AssistantReply };
export type AssistantListItem = { id: string; shop: string; name: string; brand: string | null; score: number | null; url: string; status: string; section: string | null; amount: string | null };

async function membersOnly(supabase: Parameters<typeof import("@/services/membership.server").membershipFor>[0], userId: string) {
  const { membershipFor } = await import("@/services/membership.server");
  if (!(await membershipFor(supabase, userId)).isMember) throw new Response("Members only", { status: 403 });
}

/** The member's saved chat and the shopping list the agent built. Members only. */
export const getAssistantChat = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ messages: AssistantReply[]; items: AssistantListItem[] }> => {
    await membersOnly(context.supabase, context.userId);
    const { assistantHistory } = await import("@/services/assistant/assistant.server");
    const { listShoppingItems } = await import("@/services/assistant/shoppingList.server");
    const [messages, items] = await Promise.all([assistantHistory(context.supabase), listShoppingItems(context.supabase)]);
    return { messages, items: items.map(({ id, shop, name, brand, score, url, status, section, amount }) => ({ id, shop, name, brand, score, url, status, section, amount })) };
  });

/** One reply from the agent. `reply` is null when it could not answer; `limited` says today's messages are used up. Members only. */
export const sendAssistantMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ text: z.string().trim().min(1).max(2000) }).parse(input))
  .handler(async ({ context, data }): Promise<{ reply: AssistantReply | null; limited: boolean }> => {
    await membersOnly(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { askAssistant, AssistantLimit, AssistantUnavailable } = await import("@/services/assistant/assistant.server");
    try {
      return { reply: await askAssistant(context.supabase, supabaseAdmin, context.userId, data.text), limited: false };
    } catch (error) {
      if (error instanceof AssistantLimit) return { reply: null, limited: true };
      if (error instanceof AssistantUnavailable) return { reply: null, limited: false };
      throw error;
    }
  });

/** Clears the chat, and what the agent remembers too when asked. */
export const clearAssistantChat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ memory: z.boolean() }).parse(input))
  .handler(async ({ context, data }): Promise<{ cleared: boolean }> => {
    const { clearAssistant } = await import("@/services/assistant/assistant.server");
    await clearAssistant(context.supabase, context.userId, data.memory);
    return { cleared: true };
  });
