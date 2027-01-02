import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type MemberCopy = { offlineSteps: [string, string][]; assistantPrompts: string[] };

/** Members only: the wording shown on Sláinte+ pages, handed over after the membership check. */
export const getMemberCopy = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MemberCopy> => {
    const { membershipFor } = await import("@/services/membership.server");
    const membership = await membershipFor(context.supabase, context.userId);
    if (!membership.isMember) throw new Response("Members only", { status: 403 });
    const { MEMBER_COPY } = await import("@/services/memberCopy.server");
    return MEMBER_COPY;
  });
