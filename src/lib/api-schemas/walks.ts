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

/** One reading as newer phones send it: height above sea level, and which stretch between pauses it belongs to. */
export const WalkReadingV2 = WalkReading.extend({
  alt: z.number().min(-500).max(9000).optional(),
  seg: z.number().int().min(0).max(500).optional(),
});

export const NewWalkV2 = z.object({
  points: z.array(WalkReadingV2).min(2).max(6000),
  county: z.enum(COUNTY_NAMES).optional(),
  /** Made on the phone when the walk starts, so saving the same recording twice gives one walk. */
  clientId: z.uuid().optional(),
  title: z.string().trim().max(60).optional(),
  /** The town or townland the walk started in, as the phone names it. */
  place: z.string().trim().max(60).optional(),
});

/** A saved walk with what newer screens show. Every field added here is optional to older phones. */
export const WalkV2 = Walk.extend({
  title: z.string().nullable(),
  place: z.string().nullable(),
  movingS: z.number(),
  elevationGainM: z.number().nullable(),
  newGroundM: z.number(),
});

export const WalkTotalsV2 = WalkTotals.extend({ uniqueM: z.number() });

export const WalkPhoto = z.object({
  id: z.uuid(),
  walkId: z.uuid(),
  url: z.string(),
  takenAt: z.iso.datetime({ offset: true }),
  place: z.string().nullable(),
});

export const WalkDetail = WalkV2.extend({
  splits: z.array(z.object({ m: z.number(), s: z.number() })),
  /** [metres walked, metres above sea level]. */
  elevation: z.array(z.array(z.number())),
  photos: z.array(WalkPhoto),
  /** The last earlier walk over the same route, when there is one. */
  previous: z.object({ id: z.uuid(), startedAt: z.iso.datetime({ offset: true }), movingS: z.number() }).nullable(),
});

export const WalkSummary = z.object({
  goalM: z.number(),
  weekM: z.number(),
  /** Metres walked on each day of this week, Monday first. */
  week: z.array(z.number()),
  todayM: z.number(),
  streakDays: z.number(),
  totals: WalkTotalsV2,
  achievements: z.array(z.object({ id: z.string(), title: z.string(), earned: z.boolean() })),
  words: z.number(),
});

export const IrishQuestion = z.object({ wordId: z.string(), word: z.string(), answers: z.array(z.string()) });

export const IrishReveal = z.object({
  wordId: z.string(),
  word: z.string(),
  meaning: z.string(),
  sentence: z.string(),
  english: z.string(),
  correct: z.boolean(),
});

export const IrishCollected = z.object({
  wordId: z.string(),
  word: z.string(),
  meaning: z.string(),
  sentence: z.string(),
  english: z.string(),
  unlockedAt: z.iso.datetime({ offset: true }),
  place: z.string().nullable(),
  walkId: z.uuid().nullable(),
});
