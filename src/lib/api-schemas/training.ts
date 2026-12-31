import { z } from "zod/v4";

/** A calendar day as the phone writes it: YYYY-MM-DD in the person's own time zone. */
export const TrainingDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const TrainingStatus = z.enum(["planned", "completed", "skipped"]);

/** One workout a member put on a day. `workout` names a workout the phone knows; unknown ones show by their id. */
export const TrainingEntry = z.object({
  id: z.uuid(),
  day: TrainingDay,
  workout: z.string(),
  status: TrainingStatus,
  notes: z.string(),
  completedAt: z.string().nullable(),
});
