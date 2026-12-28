import { z } from "zod/v4";

import { COUNTY_NAMES } from "@/lib/walks";

/** One reading from the phone while a walk is recorded. */
export const WalkReading = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  /** Milliseconds since 1970. */
  t: z.number().int().positive(),
});

export const NewWalk = z.object({
  points: z.array(WalkReading).min(2).max(6000),
  /** The county the walk started in, when the phone could place it. */
  county: z.enum(COUNTY_NAMES).optional(),
});

/** A saved walk. `path` is a list of [latitude, longitude] pairs. */
export const Walk = z.object({
  id: z.uuid(),
  startedAt: z.iso.datetime({ offset: true }),
  endedAt: z.iso.datetime({ offset: true }),
  distanceM: z.number(),
  durationS: z.number(),
  isLoop: z.boolean(),
  areaM2: z.number(),
  county: z.string().nullable(),
  path: z.array(z.array(z.number())),
});

export const WalkTotals = z.object({
  walks: z.number(),
  distanceM: z.number(),
  loops: z.number(),
  areaM2: z.number(),
  counties: z.array(z.string()),
});
