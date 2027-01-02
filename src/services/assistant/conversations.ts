/**
 * Saved conversations with the agent, beside the original chat. Browser-safe rules shared by the
 * server and its tests: how a conversation is named, ordered and who may use them.
 */
export const MAX_CONVERSATIONS = 100;
export const TITLE_MAX = 60;
export const DEFAULT_TITLE = "New chat";
const NAME_LENGTH = 44;

/** Saved conversations are on the owner's account first: a member who is also an admin. */
export function mayUseConversations(membership: { isMember: boolean; isAdmin: boolean }): boolean {
  return membership.isMember && membership.isAdmin;
}

export function isConversationId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/** A name someone typed: one line, trimmed, cut to length. Null when nothing is left. */
export function cleanTitle(raw: string): string | null {
  const title = raw.replace(/\s+/g, " ").trim().slice(0, TITLE_MAX).trim();
  return title || null;
}

/** A conversation's name, taken from the first thing asked in it. No model is involved. */
export function titleFrom(question: string): string {
  const line = (question.split(/\n/).find((l) => l.trim()) ?? "").replace(/\s+/g, " ").trim();
  if (!line) return DEFAULT_TITLE;
  if (line.length <= NAME_LENGTH) return line.replace(/[.!,;:]+$/, "") || DEFAULT_TITLE;
  const cut = line.slice(0, NAME_LENGTH);
  const space = cut.lastIndexOf(" ");
  return `${(space > 20 ? cut.slice(0, space) : cut).replace(/[.!?,;:]+$/, "")}…`;
}

type Ordered = { pinnedAt: string | null; archivedAt: string | null; lastMessageAt: string | null; createdAt: string };

/** Pinned first (newest pin first), then the rest by their latest message, then archived ones. */
export function inConversationOrder<T extends Ordered>(conversations: readonly T[]): T[] {
  const group = (c: Ordered) => (c.archivedAt ? 2 : c.pinnedAt ? 0 : 1);
  const when = (c: Ordered) => (group(c) === 0 ? (c.pinnedAt ?? "") : (c.lastMessageAt ?? c.createdAt));
  return [...conversations].sort((a, b) => group(a) - group(b) || (when(a) < when(b) ? 1 : when(a) > when(b) ? -1 : 0));
}
