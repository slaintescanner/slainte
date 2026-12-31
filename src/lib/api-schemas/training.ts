import { z } from "zod/v4";

/** A calendar day as the phone writes it: YYYY-MM-DD in the person's own time zone. */
export const TrainingDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const TrainingStatus = z.enum(["planned", "completed", "skipped"]);

/** A workout written for one person, such as one the agent built: its own name and exercise list. */
export const WorkoutPlan = z.object({
  name: z.string().min(1).max(80),
  minutes: z.number().min(1).max(240),
  equipment: z.string().max(80),
  warmup: z.string().max(200).nullable(),
  exercises: z
    .array(z.object({ name: z.string().min(1).max(80), sets: z.number().min(1).max(20), reps: z.string().max(40), rest: z.string().max(40), cue: z.string().max(160) }))
    .min(1)
    .max(20),
});
export type WorkoutPlan = z.infer<typeof WorkoutPlan>;

/** One workout a member put on a day. `workout` names a workout the phone knows; unknown ones show by their id. */
export const TrainingEntry = z.object({
  id: z.uuid(),
  day: TrainingDay,
  workout: z.string(),
  status: TrainingStatus,
  notes: z.string(),
  completedAt: z.string().nullable(),
  /** Set when the entry carries its own exercises instead of naming a loaded workout. */
  plan: WorkoutPlan.nullable().optional(),
});
