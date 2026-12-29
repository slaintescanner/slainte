/**
 * The walk map's sums: how far a recorded walk went, and whether it closed a loop that claims ground.
 * Browser-safe and pure; the phone carries a copy (expo/lib/walk-rule.ts) held equal by its test,
 * and the server works every figure out again from the points, so a saved walk never trusts the phone.
 */

export type WalkPoint = { lat: number; lng: number; /** Milliseconds since 1970. */ t: number };

/** A loop counts when the walk ends this close to where it began. */
export const LOOP_CLOSE_M = 200;
/** A loop must be at least this long, so standing in the garden claims nothing. */
export const LOOP_MIN_DISTANCE_M = 400;
export const LOOP_MIN_AREA_M2 = 1000;
/** Faster than a hard run: a GPS jump, a bike or a car, never a walk. */
export const MAX_SPEED_MPS = 7;
/** Points closer together than this are the phone's own jitter. */
export const MIN_STEP_M = 4;
/** A walk shorter than this is not worth keeping. */
export const MIN_WALK_M = 50;
/** How many points of a walk are kept once it is saved. */
export const KEPT_POINTS = 250;

const EARTH_M = 6371000;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Metres between two places, along the ground. */
export function metres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Whether the next reading belongs on the track after the last one kept. */
export function acceptPoint(last: WalkPoint | null, next: WalkPoint): boolean {
  if (!last) return true;
  const d = metres(last, next);
  if (d < MIN_STEP_M) return false;
  const seconds = (next.t - last.t) / 1000;
  if (seconds <= 0) return false;
  return d / seconds <= MAX_SPEED_MPS;
}

/** The readings that make up the walk, without jitter and jumps. */
export function cleanTrack(points: readonly WalkPoint[]): WalkPoint[] {
  const kept: WalkPoint[] = [];
  for (const p of points) if (acceptPoint(kept[kept.length - 1] ?? null, p)) kept.push(p);
  return kept;
}

export function trackDistance(points: readonly { lat: number; lng: number }[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += metres(points[i - 1]!, points[i]!);
  return total;
}

/** Flat metres around the walk's first point: fine over the few kilometres a walk covers. */
function flat(points: readonly { lat: number; lng: number }[]): [number, number][] {
  const o = points[0];
  if (!o) return [];
  const kx = Math.cos(rad(o.lat)) * rad(1) * EARTH_M;
  const ky = rad(1) * EARTH_M;
  return points.map((p) => [(p.lng - o.lng) * kx, (p.lat - o.lat) * ky]);
}

/** Square metres inside the track when its end is joined back to its start. */
export function enclosedArea(points: readonly { lat: number; lng: number }[]): number {
  const xy = flat(points);
  let twice = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i]!;
    const [x2, y2] = xy[(i + 1) % xy.length]!;
    twice += x1 * y2 - x2 * y1;
  }
  return Math.abs(twice) / 2;
}

export type WalkSummary = {
  distanceM: number;
  durationS: number;
  isLoop: boolean;
  areaM2: number;
  /** Metres from the last point back to the first. */ fromStartM: number;
};

/** What a cleaned track amounts to. A loop claims the ground inside it. */
export function summarise(track: readonly WalkPoint[]): WalkSummary {
  const first = track[0];
  const last = track[track.length - 1];
  if (!first || !last)
    return { distanceM: 0, durationS: 0, isLoop: false, areaM2: 0, fromStartM: 0 };
  const distance = trackDistance(track);
  const fromStart = metres(first, last);
  const area = enclosedArea(track);
  const isLoop =
    fromStart <= LOOP_CLOSE_M && distance >= LOOP_MIN_DISTANCE_M && area >= LOOP_MIN_AREA_M2;
  return {
    distanceM: Math.round(distance),
    durationS: Math.max(0, Math.round((last.t - first.t) / 1000)),
    isLoop,
    areaM2: isLoop ? Math.round(area) : 0,
    fromStartM: Math.round(fromStart),
  };
}

/** The track at no more than `max` points, always with its first and last. */
export function thin<T>(points: readonly T[], max: number = KEPT_POINTS): T[] {
  if (points.length <= max) return [...points];
  const out: T[] = [];
  const step = (points.length - 1) / (max - 1);
  for (let i = 0; i < max; i++) out.push(points[Math.round(i * step)]!);
  return out;
}

/** Every county the walk map draws: the 32 of Ireland, then England, Scotland and Wales. Only ever add to this list. */
export const COUNTY_NAMES = [
  "Antrim",
  "Armagh",
  "Carlow",
  "Cavan",
  "Clare",
  "Cork",
  "Derry",
  "Donegal",
  "Down",
  "Dublin",
  "Fermanagh",
  "Galway",
  "Kerry",
  "Kildare",
  "Kilkenny",
  "Laois",
  "Leitrim",
  "Limerick",
  "Longford",
  "Louth",
  "Mayo",
  "Meath",
  "Monaghan",
  "Offaly",
  "Roscommon",
  "Sligo",
  "Tipperary",
  "Tyrone",
  "Waterford",
  "Westmeath",
  "Wexford",
  "Wicklow",
  "Aberdeen",
  "Aberdeenshire",
  "Angus",
  "Argyll and Bute",
  "Bedfordshire",
  "Berkshire",
  "Bristol",
  "Buckinghamshire",
  "Cambridgeshire",
  "Cheshire",
  "Clackmannanshire",
  "Clwyd",
  "Cornwall",
  "Cumbria",
  "Derbyshire",
  "Devon",
  "Dorset",
  "Dumfries and Galloway",
  "Dundee",
  "Durham",
  "Dyfed",
  "East Ayrshire",
  "East Dunbartonshire",
  "East Lothian",
  "East Renfrewshire",
  "East Riding of Yorkshire",
  "East Sussex",
  "Edinburgh",
  "Essex",
  "Falkirk",
  "Fife",
  "Glasgow",
  "Gloucestershire",
  "Greater Manchester",
  "Gwent",
  "Gwynedd",
  "Hampshire",
  "Herefordshire",
  "Hertfordshire",
  "Highland",
  "Inverclyde",
  "Isle of Wight",
  "Kent",
  "Lancashire",
  "Leicestershire",
  "Lincolnshire",
  "London",
  "Merseyside",
  "Mid Glamorgan",
  "Midlothian",
  "Moray",
  "Norfolk",
  "North Ayrshire",
  "North Lanarkshire",
  "North Yorkshire",
  "Northamptonshire",
  "Northumberland",
  "Nottinghamshire",
  "Orkney",
  "Oxfordshire",
  "Perth and Kinross",
  "Powys",
  "Renfrewshire",
  "Rutland",
  "Scottish Borders",
  "Shetland",
  "Shropshire",
  "Somerset",
  "South Ayrshire",
  "South Glamorgan",
  "South Lanarkshire",
  "South Yorkshire",
  "Staffordshire",
  "Stirling",
  "Suffolk",
  "Surrey",
  "Tyne and Wear",
  "Warwickshire",
  "West Dunbartonshire",
  "West Glamorgan",
  "West Lothian",
  "West Midlands",
  "West Sussex",
  "West Yorkshire",
  "Western Isles",
  "Wiltshire",
  "Worcestershire",
] as const;

/** One reading as the phone records it: `alt` is metres above sea level, `seg` counts the stretches between pauses. */
export type WalkReading = WalkPoint & { alt?: number | undefined; seg?: number | undefined };

/** A walk as its stretches: a pause ends one and a resume begins the next. */
export function stretches<T extends { seg?: number | undefined }>(points: readonly T[]): T[][] {
  const out: T[][] = [];
  let seg: number | undefined;
  for (const p of points) {
    const s = p.seg ?? 0;
    if (!out.length || s !== seg) out.push([]);
    seg = s;
    out[out.length - 1]!.push(p);
  }
  return out;
}

export type WalkFigures = WalkSummary & {
  /** Seconds spent walking: the time between a pause and its resume is left out. */
  movingS: number;
  /** The readings kept, stretch by stretch. */
  track: WalkReading[];
};

/** What a recorded walk amounts to. The gap across a pause adds no distance and no moving time. */
export function walkFigures(points: readonly WalkReading[]): WalkFigures {
  const parts = stretches(points).map((s) => cleanTrack(s) as WalkReading[]);
  const track = parts.flat();
  const whole = summarise(track);
  let distance = 0;
  let moving = 0;
  for (const part of parts) {
    distance += trackDistance(part);
    const a = part[0];
    const b = part[part.length - 1];
    if (a && b) moving += (b.t - a.t) / 1000;
  }
  const distanceM = Math.round(distance);
  const area = enclosedArea(track);
  const isLoop = track.length > 2 && whole.fromStartM <= LOOP_CLOSE_M && distanceM >= LOOP_MIN_DISTANCE_M && area >= LOOP_MIN_AREA_M2;
  return {
    distanceM,
    durationS: whole.durationS,
    movingS: Math.max(0, Math.round(moving)),
    isLoop,
    areaM2: isLoop ? Math.round(area) : 0,
    fromStartM: whole.fromStartM,
    track,
  };
}

/** Metres climbed, from the phone's altitude readings smoothed so jitter is not counted. Null when too few readings carry one. */
export function elevationGain(track: readonly WalkReading[]): number | null {
  const alts = track.map((p) => p.alt).filter((a): a is number => typeof a === "number" && Number.isFinite(a));
  if (alts.length < 10 || alts.length < track.length * 0.6) return null;
  const smooth = alts.map((_, i) => {
    const near = alts.slice(Math.max(0, i - 3), i + 4);
    return near.reduce((sum, a) => sum + a, 0) / near.length;
  });
  let gain = 0;
  let anchor = smooth[0]!;
  for (const a of smooth) {
    if (a - anchor >= 2) {
      gain += a - anchor;
      anchor = a;
    } else if (anchor - a >= 2) anchor = a;
  }
  return Math.round(gain);
}

/** Height along the walk as [metres walked, metres above sea level], at no more than `max` points. */
export function elevationProfile(track: readonly WalkReading[], max = 60): [number, number][] {
  const out: [number, number][] = [];
  let walked = 0;
  for (const part of stretches(track)) {
    part.forEach((p, i) => {
      if (i > 0) walked += metres(part[i - 1]!, p);
      if (typeof p.alt === "number" && Number.isFinite(p.alt)) out.push([Math.round(walked), Math.round(p.alt)]);
    });
  }
  return out.length < 10 ? [] : thin(out, max);
}

/** Moving time for each kilometre, the last entry being whatever was left over. */
export function kmSplits(track: readonly WalkReading[]): { m: number; s: number }[] {
  const out: { m: number; s: number }[] = [];
  let m = 0;
  let s = 0;
  for (const part of stretches(track)) {
    for (let i = 1; i < part.length; i++) {
      let step = metres(part[i - 1]!, part[i]!);
      let time = (part[i]!.t - part[i - 1]!.t) / 1000;
      while (step > 0 && m + step >= 1000) {
        const share = (1000 - m) / step;
        out.push({ m: 1000, s: Math.round(s + time * share) });
        time -= time * share;
        step -= 1000 - m;
        m = 0;
        s = 0;
      }
      m += step;
      s += time;
    }
  }
  if (m >= 50) out.push({ m: Math.round(m), s: Math.round(s) });
  return out.slice(0, 200);
}

/** Ground is counted in small squares about 20 m across, sampled every 10 m of the walk. */
export const GROUND_SAMPLE_M = 10;
const CELL_LAT = 0.0002;
const CELL_LNG = 0.0003;
const cellOf = (lat: number, lng: number) => `${Math.floor(lat / CELL_LAT)}:${Math.floor(lng / CELL_LNG)}`;

/** The square of ground under every 10 m of the walk, in walking order. */
export function groundSamples(track: readonly WalkReading[]): string[] {
  const out: string[] = [];
  for (const part of stretches(track)) {
    let carry = 0;
    const first = part[0];
    if (first) out.push(cellOf(first.lat, first.lng));
    for (let i = 1; i < part.length; i++) {
      const a = part[i - 1]!;
      const b = part[i]!;
      const d = metres(a, b);
      let at = GROUND_SAMPLE_M - carry;
      while (at <= d) {
        const f = at / d;
        out.push(cellOf(a.lat + (b.lat - a.lat) * f, a.lng + (b.lng - a.lng) * f));
        at += GROUND_SAMPLE_M;
      }
      carry = (carry + d) % GROUND_SAMPLE_M;
    }
  }
  return out;
}

/**
 * How much of a walk is ground the person had not walked before. Ground already theirs counts for
 * nothing, and coming back over a stretch walked earlier on the same walk counts once.
 */
export function newGround(samples: readonly string[], owned: ReadonlySet<string>): { cells: string[]; metres: number } {
  const fresh = new Set<string>();
  // Where each square was last sampled, and whether that pass over it was the first.
  const seen = new Map<string, { at: number; first: boolean }>();
  let count = 0;
  samples.forEach((cell, i) => {
    if (owned.has(cell)) return;
    const last = seen.get(cell);
    const first = last === undefined ? true : i - last.at <= 3 && last.first;
    if (first) count++;
    seen.set(cell, { at: i, first });
    fresh.add(cell);
  });
  return { cells: [...fresh], metres: count * GROUND_SAMPLE_M };
}

/** Days in a row with a walk, counted back from today or yesterday. `days` are YYYY-MM-DD, newest first. */
export function streakDays(days: readonly string[], today: string): number {
  const at = (d: string) => Math.round(Date.parse(`${d}T00:00:00Z`) / 86_400_000);
  let expect = at(today);
  let n = 0;
  for (const d of days) {
    const day = at(d);
    if (n === 0 && day === expect - 1) expect = day;
    if (day !== expect) break;
    n++;
    expect--;
  }
  return n;
}
