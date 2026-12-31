import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { MembershipSummary } from "@/services/membership.server";

/**
 * Who the walk map is open to. The owner is trying it on their own account first, and hands
 * it to chosen members with the `walker` role, which opens nothing else. Change this one
 * line to `m.isMember` to open it to every Sláinte+ member.
 */
export function walkMapOpenFor(m: Pick<MembershipSummary, "isMember" | "isAdmin">, walker: boolean): boolean {
  return m.isAdmin || (m.isMember && walker);
}

type Db = SupabaseClient<Database>;

/** Whether the walking section is open to this person; reads their own role row. */
export async function walkMapOpen(supabase: Db, userId: string, m: Pick<MembershipSummary, "isMember" | "isAdmin">) {
  if (walkMapOpenFor(m, false)) return true;
  if (!walkMapOpenFor(m, true)) return false;
  const role = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "walker").maybeSingle();
  // A failed read must not look like a no: the phone forgets its kept yes on a no.
  if (role.error) throw new Error("Could not read walking access");
  return walkMapOpenFor(m, !!role.data);
}

/** The walking section is checked here, not on the phone. */
export async function mustBeOpen(supabase: Db, userId: string) {
  const { membershipFor } = await import("@/services/membership.server");
  if (!(await walkMapOpen(supabase, userId, await membershipFor(supabase, userId)))) {
    const { apiError } = await import("@/lib/api-route");
    throw apiError(403, "The walk map is not open yet");
  }
}
type WalkRow = Database["public"]["Tables"]["walks"]["Row"];
export type WalkListRow = Pick<
  WalkRow,
  | "id" | "started_at" | "ended_at" | "distance_m" | "duration_s" | "is_loop" | "area_m2" | "county" | "path"
  | "title" | "place" | "moving_s" | "elevation_gain_m" | "new_ground_m"
>;
export const WALK_COLUMNS =
  "id, started_at, ended_at, distance_m, duration_s, is_loop, area_m2, county, path, title, place, moving_s, elevation_gain_m, new_ground_m";
export const PHOTO_BUCKET = "walk-photos";
export const MAX_PHOTOS_PER_WALK = 12;

export function pathOf(value: unknown): number[][] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (p): p is [number, number] => Array.isArray(p) && p.length === 2 && typeof p[0] === "number" && typeof p[1] === "number",
  );
}

export const toWalk = (row: WalkListRow) => ({
  id: row.id,
  startedAt: new Date(row.started_at).toISOString(),
  endedAt: new Date(row.ended_at).toISOString(),
  distanceM: row.distance_m,
  durationS: row.duration_s,
  isLoop: row.is_loop,
  areaM2: row.area_m2,
  county: row.county,
  path: pathOf(row.path),
  title: row.title,
  place: row.place,
  movingS: row.moving_s ?? row.duration_s,
  elevationGainM: row.elevation_gain_m,
  newGroundM: row.new_ground_m,
});

type Stats = {
  walks: number; distanceM: number; uniqueM: number; loops: number; areaM2: number; counties: string[];
  today: string; todayM: number; week: number[]; days: string[];
};

/** A person's own walking totals, read as them. */
export async function walkStats(db: Db): Promise<Stats> {
  const { data, error } = await db.rpc("my_walk_stats");
  if (error) throw error;
  const s = (data ?? {}) as Partial<Record<keyof Stats, unknown>>;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);
  const list = <T>(v: unknown, map: (x: unknown) => T) => (Array.isArray(v) ? v.map(map) : []);
  return {
    walks: n(s.walks), distanceM: n(s.distanceM), uniqueM: n(s.uniqueM), loops: n(s.loops), areaM2: n(s.areaM2),
    counties: list(s.counties, String), today: typeof s.today === "string" ? s.today : new Date().toISOString().slice(0, 10),
    todayM: n(s.todayM), week: list(s.week, n), days: list(s.days, String),
  };
}

export const totalsOf = (s: Stats) => ({
  walks: s.walks, distanceM: s.distanceM, loops: s.loops, areaM2: s.areaM2, counties: s.counties, uniqueM: s.uniqueM,
});

export const DEFAULT_WEEKLY_GOAL_M = 20_000;

/** What the walker has earned so far. Titles are plain facts about their own walks. */
export function achievementsFor(s: Stats, streak: number) {
  const km = s.distanceM / 1000;
  return [
    { id: "first-walk", title: "First walk", earned: s.walks >= 1 },
    { id: "first-loop", title: "First loop", earned: s.loops >= 1 },
    { id: "first-county", title: "First county", earned: s.counties.length >= 1 },
    { id: "km-10", title: "10 km walked", earned: km >= 10 },
    { id: "km-50", title: "50 km walked", earned: km >= 50 },
    { id: "km-100", title: "100 km walked", earned: km >= 100 },
    { id: "counties-5", title: "5 counties", earned: s.counties.length >= 5 },
    { id: "streak-7", title: "7 days in a row", earned: streak >= 7 },
  ];
}

/**
 * Records which ground a walk covered and how much of it was new to the person. Squares already
 * theirs stay with the walk that first covered them, so a repeated route explores nothing.
 */
export async function claimGround(userId: string, walkId: string, track: readonly { lat: number; lng: number; t: number; seg?: number | undefined }[]): Promise<number> {
  const { groundSamples, newGround } = await import("@/lib/walks");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const samples = groundSamples(track);
  const unique = [...new Set(samples)];
  const owned = new Set<string>();
  for (let i = 0; i < unique.length; i += 150) {
    const { data, error } = await supabaseAdmin.from("walk_cells").select("cell").eq("user_id", userId).in("cell", unique.slice(i, i + 150));
    if (error) throw error;
    for (const r of data) owned.add(r.cell);
  }
  const fresh = newGround(samples, owned);
  for (let i = 0; i < fresh.cells.length; i += 500) {
    const { error } = await supabaseAdmin
      .from("walk_cells")
      .upsert(fresh.cells.slice(i, i + 500).map((cell) => ({ user_id: userId, cell, walk_id: walkId })), { onConflict: "user_id,cell", ignoreDuplicates: true });
    if (error) throw error;
  }
  const { error } = await supabaseAdmin.from("walks").update({ new_ground_m: fresh.metres }).eq("id", walkId).eq("user_id", userId);
  if (error) throw error;
  return fresh.metres;
}

/** How long a walk photo's address works: long enough to load the screen, short enough that it stops soon after access ends. */
const PHOTO_LINK_S = 600;

/** Short-lived addresses for a person's own walk photos. */
export async function signedPhotos(rows: { id: string; walk_id: string; path: string; created_at: string }[], places: ReadonlyMap<string, string | null>) {
  if (!rows.length) return [];
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.storage.from(PHOTO_BUCKET).createSignedUrls(rows.map((r) => r.path), PHOTO_LINK_S);
  if (error) throw error;
  const urls = new Map(data.map((d) => [d.path, d.signedUrl]));
  return rows.flatMap((r) => {
    const url = urls.get(r.path);
    return url ? [{ id: r.id, walkId: r.walk_id, url, takenAt: new Date(r.created_at).toISOString(), place: places.get(r.walk_id) ?? null }] : [];
  });
}
