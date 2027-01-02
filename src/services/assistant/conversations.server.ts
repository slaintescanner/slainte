/**
 * Saved conversations: the server side. The three tables are closed to the apps, so every function
 * here uses the server's own access and names the person in every query. A conversation id that
 * is not theirs reads as "not there", the same as one that never existed. Call these only after
 * `conversationGate` has passed.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { type AssistantReply, toReply } from "./assistant.server";
import { DEFAULT_TITLE, inConversationOrder, isConversationId, MAX_CONVERSATIONS, mayUseConversations, titleFrom } from "./conversations";

type Db = SupabaseClient<Database>;

/** A request that is turned away, with the status the route answers. Kept free of the route helper so it can be checked on its own. */
export class ConversationRefusal extends Error {
  constructor(
    readonly status: 400 | 403 | 404 | 409,
    message: string,
  ) {
    super(message);
  }
}
type Row = Database["public"]["Tables"]["assistant_conversations"]["Row"];

const COLUMNS = "id, user_id, title, named, pinned_at, archived_at, last_message_at, created_at";

export type Conversation = { id: string; title: string; pinned: boolean; archived: boolean; lastMessageAt: string | null; createdAt: string };

export function toConversation(row: Row): Conversation {
  return { id: row.id, title: row.title, pinned: row.pinned_at !== null, archived: row.archived_at !== null, lastMessageAt: row.last_message_at, createdAt: row.created_at };
}

/** Who may use saved conversations at all: a member on the owner's account. Everyone else gets 403. */
export async function conversationGate(db: Db, userId: string): Promise<void> {
  const { membershipFor } = await import("@/services/membership.server");
  if (!mayUseConversations(await membershipFor(db, userId))) throw new ConversationRefusal(403, "Not available");
}

export async function listConversations(admin: Db, userId: string): Promise<Conversation[]> {
  const { data, error } = await admin.from("assistant_conversations").select(COLUMNS).eq("user_id", userId).order("created_at", { ascending: false }).order("id").limit(MAX_CONVERSATIONS);
  if (error) throw error;
  return inConversationOrder((data ?? []).map((row) => ({ row, pinnedAt: row.pinned_at, archivedAt: row.archived_at, lastMessageAt: row.last_message_at, createdAt: row.created_at }))).map((x) => toConversation(x.row));
}

/** This person's conversation, or null when the id is malformed, unknown or someone else's. */
export async function findConversation(admin: Db, userId: string, id: string): Promise<Row | null> {
  if (!isConversationId(id)) return null;
  const { data, error } = await admin.from("assistant_conversations").select(COLUMNS).eq("id", id).eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function mustFindConversation(admin: Db, userId: string, id: string): Promise<Row> {
  const row = await findConversation(admin, userId, id);
  if (!row) throw new ConversationRefusal(404, "Conversation not found");
  return row;
}

/** A new conversation. One that is still empty is handed back instead, so unused ones do not pile up. */
export async function openConversation(admin: Db, userId: string): Promise<Conversation> {
  const empty = await admin
    .from("assistant_conversations")
    .select(COLUMNS)
    .eq("user_id", userId)
    .is("last_message_at", null)
    .is("archived_at", null)
    .eq("named", false)
    .order("created_at", { ascending: false })
    .limit(1);
  if (empty.error) throw empty.error;
  if (empty.data?.[0]) return toConversation(empty.data[0]);
  const held = await admin.from("assistant_conversations").select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (held.error) throw held.error;
  if ((held.count ?? 0) >= MAX_CONVERSATIONS) throw new ConversationRefusal(400, "Too many conversations");
  const made = await admin.from("assistant_conversations").insert({ user_id: userId, title: DEFAULT_TITLE }).select(COLUMNS).single();
  if (made.error) throw made.error;
  return toConversation(made.data);
}

export async function conversationMessages(admin: Db, userId: string, id: string): Promise<AssistantReply[]> {
  const { data, error } = await admin
    .from("assistant_conversation_messages")
    .select("id, role, content, list, created_at, blocks")
    .eq("user_id", userId)
    .eq("conversation_id", id)
    .order("created_at", { ascending: false })
    .order("id")
    .limit(80);
  if (error) throw error;
  return (data ?? []).reverse().map(toReply);
}

export async function changeConversation(
  admin: Db,
  userId: string,
  id: string,
  change: { title?: string | undefined; pinned?: boolean | undefined; archived?: boolean | undefined },
): Promise<Conversation> {
  const now = new Date().toISOString();
  const patch: Database["public"]["Tables"]["assistant_conversations"]["Update"] = {};
  if (change.title !== undefined) {
    patch.title = change.title;
    patch.named = true;
  }
  if (change.pinned !== undefined) patch.pinned_at = change.pinned ? now : null;
  if (change.archived !== undefined) patch.archived_at = change.archived ? now : null;
  if (Object.keys(patch).length === 0) return toConversation(await mustFindConversation(admin, userId, id));
  const { data, error } = await admin.from("assistant_conversations").update(patch).eq("id", id).eq("user_id", userId).select(COLUMNS).maybeSingle();
  if (error) throw error;
  if (!data) throw new ConversationRefusal(404, "Conversation not found");
  return toConversation(data);
}

/** Removes this one conversation with its messages and day notes. Nothing else is touched. */
export async function removeConversation(admin: Db, userId: string, id: string): Promise<boolean> {
  const { data, error } = await admin.from("assistant_conversations").delete().eq("id", id).eq("user_id", userId).select("id");
  if (error) throw error;
  return (data ?? []).length > 0;
}

/** After a reply: the conversation moves up the list, and takes its name from the first question if it has none. */
export async function noteReply(admin: Db, userId: string, conversation: Row, question: string, at: string): Promise<Conversation> {
  const patch: Database["public"]["Tables"]["assistant_conversations"]["Update"] = { last_message_at: at };
  if (!conversation.named) {
    patch.title = titleFrom(question);
    patch.named = true;
  }
  const { data, error } = await admin.from("assistant_conversations").update(patch).eq("id", conversation.id).eq("user_id", userId).select(COLUMNS).maybeSingle();
  if (error || !data) {
    // The reply is already saved; the list order catches up on the next message.
    console.error("[slainte] conversation not updated after a reply", error?.message ?? "gone");
    return toConversation({ ...conversation, ...patch } as Row);
  }
  return toConversation(data);
}
