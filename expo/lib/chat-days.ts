/** The chat laid out by day: it opens on today, with earlier days tucked behind one tap. */
import { dayKey } from "./steps-rule";

export type ChatRow<M> = { kind: "day"; id: string; label: string } | { kind: "message"; id: string; message: M };

export function dayLabel(key: string, now: Date): string {
  if (key === dayKey(now)) return "Today";
  if (key === dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return "Yesterday";
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" });
}

/**
 * The rows the chat shows, oldest first, each day under its own heading. Earlier days are left out
 * until asked for; `earlier` says how many messages wait there.
 */
export function chatRows<M extends { id: string; at: string }>(messages: readonly M[], now: Date, showEarlier: boolean): { rows: ChatRow<M>[]; earlier: number } {
  const today = dayKey(now);
  const rows: ChatRow<M>[] = [];
  let earlier = 0;
  let last: string | null = null;
  for (const message of messages) {
    const key = dayKey(new Date(message.at));
    // A message dated ahead of this phone's clock still belongs to today.
    const day = key > today ? today : key;
    if (day !== today) earlier += 1;
    if (day !== today && !showEarlier) continue;
    if (day !== last && (showEarlier || last !== null)) rows.push({ kind: "day", id: `day-${day}`, label: dayLabel(day, now) });
    last = day;
    rows.push({ kind: "message", id: message.id, message });
  }
  return { rows, earlier };
}

export type ChatDay = { key: string; label: string; count: number; preview: string };

const PREVIEW = 64;

/**
 * The saved chat as a list of days for the menu: how many messages sit in today, and each earlier
 * day newest first with its count and the first thing the person asked. Only real messages count.
 */
export function chatDays<M extends { at: string; role: string; text: string }>(messages: readonly M[], now: Date): { today: number; earlier: ChatDay[] } {
  const todayKey = dayKey(now);
  const days = new Map<string, ChatDay>();
  let today = 0;
  for (const message of messages) {
    const key = dayKey(new Date(message.at));
    if (key >= todayKey) {
      today += 1;
      continue;
    }
    const day = days.get(key) ?? { key, label: dayLabel(key, now), count: 0, preview: "" };
    day.count += 1;
    if (!day.preview && message.role === "user") {
      const line = message.text.replace(/\s+/g, " ").trim();
      day.preview = line.length > PREVIEW ? `${line.slice(0, PREVIEW - 1).trimEnd()}…` : line;
    }
    days.set(key, day);
  }
  return { today, earlier: [...days.values()].sort((a, b) => (a.key < b.key ? 1 : -1)) };
}
