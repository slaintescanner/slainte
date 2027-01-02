/**
 * Where one chat's messages and day notes are kept. The original chat and each saved conversation
 * live in separate tables, so the agent reads and writes through this and never mixes them: a
 * conversation's rows are invisible to the original chat, and the other way round.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/integrations/supabase/types";

type Db = SupabaseClient<Database>;
type Res<T> = { data: T | null; error: { message: string } | null };

export type ChatLine = { role: string; content: string; blocks?: unknown; created_at: string };
export type StoredLine = { id: string; role: string; content: string; list: unknown; created_at: string; blocks?: unknown };
export type NewLine = { role: "user" | "assistant"; content: string; list?: Json | null; blocks?: Json | null };

export interface ChatStore {
  /** The newest messages, newest first. */
  recent(limit: number): Promise<Res<ChatLine[]>>;
  /** When the newest message before this moment was written, or null when there is none. */
  lastBefore(iso: string): Promise<Res<string | null>>;
  notes(limit: number): Promise<Res<{ day: string; note: string }[]>>;
  /** Messages from `fromIso` (when given) up to `beforeIso`, newest first, for the note writer. */
  span(fromIso: string | null, beforeIso: string, limit: number): Promise<Res<ChatLine[]>>;
  add(line: NewLine): Promise<Res<StoredLine>>;
  remove(id: string): Promise<void>;
  saveNote(day: string, note: string): Promise<{ error: { message: string } | null }>;
}

/** The original chat: read as the signed-in person, written with the server's own access, exactly as before. */
export function originalChat(db: Db, admin: Db, userId: string): ChatStore {
  return {
    recent: async (limit) => db.from("assistant_messages").select("role, content, blocks, created_at").order("created_at", { ascending: false }).limit(limit),
    lastBefore: async (iso) => {
      const r = await db.from("assistant_messages").select("created_at").lt("created_at", iso).order("created_at", { ascending: false }).limit(1);
      return { data: r.data?.[0]?.created_at ?? null, error: r.error };
    },
    notes: async (limit) => db.from("assistant_day_notes").select("day, note").order("day", { ascending: false }).limit(limit),
    span: async (fromIso, beforeIso, limit) => {
      let q = db.from("assistant_messages").select("role, content, created_at").lt("created_at", beforeIso);
      if (fromIso) q = q.gte("created_at", fromIso);
      return q.order("created_at", { ascending: false }).order("id").limit(limit);
    },
    add: async (line) =>
      admin
        .from("assistant_messages")
        .insert({ user_id: userId, role: line.role, content: line.content, list: line.list ?? null, blocks: line.blocks ?? null })
        .select("id, role, content, list, created_at, blocks")
        .single(),
    remove: async (id) => {
      await db.from("assistant_messages").delete().eq("id", id);
    },
    saveNote: async (day, note) => admin.from("assistant_day_notes").upsert({ user_id: userId, day, note }, { onConflict: "user_id,day" }),
  };
}

/**
 * One saved conversation. The tables are closed to the apps, so every read and write here goes
 * through the server's own access and names both the person and the conversation: a conversation
 * id that belongs to someone else finds nothing.
 */
export function conversationChat(admin: Db, userId: string, conversationId: string): ChatStore {
  const mine = () => admin.from("assistant_conversation_messages");
  return {
    recent: async (limit) =>
      mine().select("role, content, blocks, created_at").eq("user_id", userId).eq("conversation_id", conversationId).order("created_at", { ascending: false }).limit(limit),
    lastBefore: async (iso) => {
      const r = await mine().select("created_at").eq("user_id", userId).eq("conversation_id", conversationId).lt("created_at", iso).order("created_at", { ascending: false }).limit(1);
      return { data: r.data?.[0]?.created_at ?? null, error: r.error };
    },
    notes: async (limit) =>
      admin.from("assistant_conversation_day_notes").select("day, note").eq("user_id", userId).eq("conversation_id", conversationId).order("day", { ascending: false }).limit(limit),
    span: async (fromIso, beforeIso, limit) => {
      let q = mine().select("role, content, created_at").eq("user_id", userId).eq("conversation_id", conversationId).lt("created_at", beforeIso);
      if (fromIso) q = q.gte("created_at", fromIso);
      return q.order("created_at", { ascending: false }).order("id").limit(limit);
    },
    add: async (line) =>
      mine()
        .insert({ user_id: userId, conversation_id: conversationId, role: line.role, content: line.content, list: line.list ?? null, blocks: line.blocks ?? null })
        .select("id, role, content, list, created_at, blocks")
        .single(),
    remove: async (id) => {
      await mine().delete().eq("id", id).eq("user_id", userId).eq("conversation_id", conversationId);
    },
    saveNote: async (day, note) =>
      admin.from("assistant_conversation_day_notes").upsert({ user_id: userId, conversation_id: conversationId, day, note }, { onConflict: "conversation_id,day" }),
  };
}
