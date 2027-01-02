/**
 * Saved conversations as the Agent's menu lists them. The server decides the order; these keep the
 * list on the phone in step after a rename, pin, archive, delete or a new reply, without a reload.
 */
export type ChatEntry = { id: string; title: string; pinned: boolean; archived: boolean; lastMessageAt: string | null; createdAt: string };

const latest = (c: ChatEntry) => c.lastMessageAt ?? c.createdAt;

/** Pinned first, then the rest by their latest message; archived ones apart. */
export function chatGroups<C extends ChatEntry>(chats: readonly C[]): { pinned: C[]; recent: C[]; archived: C[] } {
  const newest = (a: C, b: C) => (latest(a) < latest(b) ? 1 : latest(a) > latest(b) ? -1 : 0);
  return {
    pinned: chats.filter((c) => c.pinned && !c.archived),
    recent: chats.filter((c) => !c.pinned && !c.archived).sort(newest),
    archived: chats.filter((c) => c.archived).sort(newest),
  };
}

/** The list with this conversation put in, or replaced where it already was. A new one goes first. */
export function withChat<C extends ChatEntry>(chats: readonly C[], chat: C): C[] {
  return chats.some((c) => c.id === chat.id) ? chats.map((c) => (c.id === chat.id ? chat : c)) : [chat, ...chats];
}

export function withoutChat<C extends ChatEntry>(chats: readonly C[], id: string): C[] {
  return chats.filter((c) => c.id !== id);
}

/** When a conversation last had a message, in a few words for its row. */
export function chatWhen(chat: ChatEntry, now: Date): string {
  if (!chat.lastMessageAt) return "Nothing asked yet";
  const at = new Date(chat.lastMessageAt);
  const day = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  if (day(at) === day(now)) return "Today";
  if (day(at) === day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return "Yesterday";
  return at.toLocaleDateString("en-IE", { day: "numeric", month: "short" });
}
