import { COUNTIES, IRELAND_PROJECTION, IRELAND_SIZE, type Land } from "./ireland-data";
import { metres } from "./walk-rule";

/** Ireland and Great Britain as the walk map draws them: every county, and one long route to walk along each island. */

export { IRELAND_SIZE, pathOf };
export type { Land };
export type Shape = { name: string; land: Land; d: string; label: readonly [number, number]; room: number };
export type Place = { lat: number; lng: number };

/** A place in the map's own units. */
export function project(p: Place): [number, number] {
  const { lon0, lat1, lat0, k } = IRELAND_PROJECTION;
  return [(p.lng - lon0) * Math.cos((lat0 * Math.PI) / 180) * k, (lat1 - p.lat) * k];
}

function inside(ring: readonly number[], x: number, y: number): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i]!, yi = ring[i + 1]!, xj = ring[j]!, yj = ring[j + 1]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** The county a place is in, or null out at sea or off both islands. */
export function countyAt(p: Place): string | null {
  const [x, y] = project(p);
  for (const c of COUNTIES) if (c.rings.some((r) => inside(r, x, y))) return c.name;
  return null;
}

let shapes: Shape[] | null = null;
function pathOf(rings: readonly (readonly number[])[]): string {
  return rings
    .map((r) => {
      let d = "";
      for (let i = 0; i < r.length; i += 2) d += `${i === 0 ? "M" : "L"}${r[i]} ${r[i + 1]}`;
      return `${d}Z`;
    })
    .join("");
}

export type Box = { x: number; y: number; w: number; h: number };

/** The frame that holds these outlines with room around them, at the given width to height. */
export function frame(rings: readonly (readonly number[])[], room: number, aspect: number): Box {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of rings)
    for (let i = 0; i < r.length; i += 2) {
      x0 = Math.min(x0, r[i]!);
      x1 = Math.max(x1, r[i]!);
      y0 = Math.min(y0, r[i + 1]!);
      y1 = Math.max(y1, r[i + 1]!);
    }
  let w = (x1 - x0) * (1 + 2 * room);
  let h = (y1 - y0) * (1 + 2 * room);
  if (w / h < aspect) w = h * aspect;
  else h = w / aspect;
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}

/** Each county as a drawing path, with the spot its name sits on. */
export function countyShapes(): Shape[] {
  shapes ??= COUNTIES.map((c) => ({ name: c.name, land: c.land, d: pathOf(c.rings), label: c.label, room: c.room }));
  return shapes;
}

type Bend = Place & { name?: string };

/**
 * The long walks: each island end to end, by places people know. Named places are the stops;
 * the unnamed ones are bends that keep the line on the roads between them.
 */
const MIZEN_TO_MALIN: readonly Bend[] = [
  { name: "Mizen Head", lat: 51.4497, lng: -9.8189 },
  { lat: 51.68, lng: -9.45 },
  { lat: 51.88, lng: -9.58 },
  { name: "Killarney", lat: 52.0599, lng: -9.5044 },
  { lat: 52.445, lng: -9.485 },
  { lat: 52.565, lng: -9.375 },
  { lat: 52.625, lng: -9.39 },
  { lat: 52.932, lng: -9.33 },
  { name: "the Cliffs of Moher", lat: 52.9719, lng: -9.42 },
  { lat: 53.105, lng: -9.15 },
  { lat: 53.13, lng: -8.93 },
  { lat: 53.265, lng: -8.925 },
  { name: "Galway", lat: 53.2707, lng: -9.0568 },
  { lat: 53.455, lng: -9.54 },
  { lat: 53.58, lng: -9.67 },
  { name: "Croagh Patrick", lat: 53.7595, lng: -9.6584 },
  { lat: 53.8, lng: -9.52 },
  { lat: 53.945, lng: -8.95 },
  { lat: 54.05, lng: -8.73 },
  { name: "Sligo", lat: 54.2766, lng: -8.4761 },
  { lat: 54.47, lng: -8.27 },
  { lat: 54.654, lng: -8.11 },
  { lat: 54.95, lng: -7.73 },
  { lat: 55.13, lng: -7.46 },
  { lat: 55.25, lng: -7.26 },
  { name: "Malin Head", lat: 55.381, lng: -7.3737 },
];

const LANDS_END_TO_JOHN_O_GROATS: readonly Bend[] = [
  { name: "Land's End", lat: 50.075, lng: -5.695 },
  { lat: 50.3, lng: -5.05 },
  { lat: 50.5, lng: -4.65 },
  { lat: 50.74, lng: -4.0 },
  { name: "Exeter", lat: 50.7236, lng: -3.5275 },
  { lat: 51.02, lng: -3.1 },
  { name: "Bath", lat: 51.3811, lng: -2.359 },
  { lat: 51.86, lng: -2.24 },
  { lat: 52.19, lng: -2.22 },
  { lat: 52.48, lng: -1.9 },
  { lat: 53.0, lng: -2.18 },
  { name: "the Peak District", lat: 53.35, lng: -1.83 },
  { lat: 53.96, lng: -2.02 },
  { lat: 54.2, lng: -2.6 },
  { name: "the Lake District", lat: 54.38, lng: -2.91 },
  { lat: 54.66, lng: -2.75 },
  { lat: 54.89, lng: -2.93 },
  { lat: 55.02, lng: -3.07 },
  { lat: 55.33, lng: -3.44 },
  { lat: 55.6, lng: -3.75 },
  { name: "Glasgow", lat: 55.8642, lng: -4.2518 },
  { lat: 56.1, lng: -4.55 },
  { lat: 56.39, lng: -4.62 },
  { lat: 56.66, lng: -4.95 },
  { name: "Fort William", lat: 56.82, lng: -5.07 },
  { lat: 57.145, lng: -4.68 },
  { name: "Inverness", lat: 57.46, lng: -4.23 },
  { lat: 57.48, lng: -4.48 },
  { lat: 57.61, lng: -4.52 },
  { lat: 57.73, lng: -4.32 },
  { lat: 57.89, lng: -4.37 },
  { lat: 58.01, lng: -4.08 },
  { lat: 58.15, lng: -3.74 },
  { lat: 58.3, lng: -3.42 },
  { lat: 58.45, lng: -3.17 },
  { name: "John o' Groats", lat: 58.632, lng: -3.08 },
];

export type RouteProgress = {
  /** Where the walker has got to along the route. */
  at: Place;
  /** The next named stop, or null once the far end is reached. */
  next: { name: string; awayM: number } | null;
};

export type LongWalk = {
  island: "Ireland" | "Britain";
  /** Every place the line passes through, named or not. */
  bends: readonly Place[];
  stops: readonly (Place & { name: string })[];
  lengthM: number;
  /** How far along the walk a total distance reaches. */
  progress: (distanceM: number) => RouteProgress;
  /** The walk for drawing: the part walked, the part ahead, and where the walker stands. */
  drawing: (distanceM: number) => { walked: string; ahead: string; at: [number, number] };
};

const STEPS = 10;
const points = (line: readonly { x: number; y: number }[]) => line.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

function longWalk(island: LongWalk["island"], path: readonly Bend[]): LongWalk {
  const legs = path.slice(1).map((stop, i) => metres(path[i]!, stop));
  const lengthM = legs.reduce((a, b) => a + b, 0);

  const progress = (distanceM: number): RouteProgress => {
    let left = Math.max(0, distanceM);
    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i]!;
      const from = path[i]!;
      const to = path[i + 1]!;
      if (left < leg) {
        const f = left / leg;
        const at = { lat: from.lat + (to.lat - from.lat) * f, lng: from.lng + (to.lng - from.lng) * f };
        let awayM = leg - left;
        for (let j = i + 1; j < path.length; j++) {
          const name = path[j]!.name;
          if (name) return { at, next: { name, awayM } };
          awayM += legs[j] ?? 0;
        }
        return { at, next: null };
      }
      left -= leg;
    }
    return { at: path[path.length - 1]!, next: null };
  };

  let drawn: { x: number; y: number; m: number }[] | null = null;
  // The walk as a smooth line in the map's own units, each point knowing how far along it is.
  const line = () => {
    if (drawn) return drawn;
    const pts = path.map(project);
    const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))]!;
    const out: { x: number; y: number; m: number }[] = [];
    let before = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let s = 0; s < STEPS; s++) {
        const t = s / STEPS;
        // Catmull-Rom: a curve that passes through every place on the way.
        const c = (k: 0 | 1) =>
          0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
        out.push({ x: c(0), y: c(1), m: before + legs[i]! * t });
      }
      before += legs[i]!;
    }
    const end = pts[pts.length - 1]!;
    out.push({ x: end[0], y: end[1], m: lengthM });
    drawn = out;
    return out;
  };

  const drawing = (distanceM: number) => {
    const all = line();
    const m = Math.max(0, Math.min(lengthM, distanceM));
    let i = all.findIndex((p) => p.m >= m);
    if (i < 0) i = all.length - 1;
    const b = all[i]!;
    const a = all[Math.max(0, i - 1)]!;
    const f = b.m > a.m ? (m - a.m) / (b.m - a.m) : 0;
    const here = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    return { walked: points([...all.slice(0, i), here]), ahead: points([here, ...all.slice(i)]), at: [here.x, here.y] as [number, number] };
  };

  return { island, bends: path, stops: path.filter((p): p is Place & { name: string } => p.name !== undefined), lengthM, progress, drawing };
}

/** One long walk for each island. The same total distance moves the walker along both. */
export const LONG_WALKS: readonly LongWalk[] = [longWalk("Ireland", MIZEN_TO_MALIN), longWalk("Britain", LANDS_END_TO_JOHN_O_GROATS)];
