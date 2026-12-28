import type { MembershipSummary } from "@/services/membership.server";

/**
 * Who the walk map is open to. The owner is trying it on their own account first;
 * change this one line to `m.isMember` to open it to every Sláinte+ member.
 */
export function walkMapOpenFor(m: Pick<MembershipSummary, "isMember" | "isAdmin">): boolean {
  return m.isAdmin;
}
