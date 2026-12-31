
import type { Database } from "@/integrations/supabase/types";
import { apiError } from "@/lib/api-route";
import { WorkoutPlan } from "@/lib/api-schemas/training";

type Row = Pick<Database["public"]["Tables"]["workout_entries"]["Row"], "id" | "day" | "workout" | "status" | "notes" | "completed_at" | "plan">;

export const TRAINING_COLUMNS = "id, day, workout, status, notes, completed_at, plan";

export function toEntry(row: Row) {
  const status: "planned" | "completed" | "skipped" = row.status === "completed" ? "completed" : row.status === "skipped" ? "skipped" : "planned";
  return { id: row.id, day: row.day, workout: row.workout, status, notes: row.notes, completedAt: row.completed_at, plan: planOf(row.plan) };
}

/** A stored plan the phone can trust, or none. */
function planOf(raw: unknown) {
  const read = WorkoutPlan.safeParse(raw);
  return read.success ? read.data : null;
}

/** The training calendar comes with Sláinte+; checked here, not on the phone. */
export async function mustBeMember(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
  if (!(await isMemberOrAdmin(supabaseAdmin, userId))) throw apiError(403, "Members only");
}

