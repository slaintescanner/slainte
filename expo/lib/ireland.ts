import { COUNTIES, IRELAND_PROJECTION, IRELAND_SIZE } from "./ireland-data";
import { metres } from "./walk-rule";

/** The island of Ireland as the walk map draws it: 32 counties, and one long route to walk along. */

export { IRELAND_SIZE, pathOf };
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

/** The county a place is in, or null out at sea or off the island. */
export function countyAt(p: Place): string | null {
  const [x, y] = project(p);
  for (const c of COUNTIES) if (c.rings.some((r) => inside(r, x, y))) return c.name;
  return null;
}

let shapes: { name: string; d: string; label: readonly [number, number] }[] | null = null;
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
export function countyShapes(): { name: string; d: string; label: readonly [number, number] }[] {
  shapes ??= COUNTIES.map((c) => ({ name: c.name, d: pathOf(c.rings), label: c.label }));
  return shapes;
}

/**
 * The long walk: the island end to end, by places people know. Named places are the stops;
 * the unnamed ones are bends that keep the line on the roads between them.
 */
const PATH: readonly (Place & { name?: string })[] = [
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

export const ROUTE_BENDS: readonly Place[] = PATH;
export const ROUTE = PATH.filter((p): p is Place & { name: string } => p.name !== undefined);

const LEGS = PATH.slice(1).map((stop, i) => metres(PATH[i]!, stop));
export const ROUTE_M = LEGS.reduce((a, b) => a + b, 0);

export type RouteProgress = {
  /** Where the walker has got to along the route. */
  at: Place;
  /** The next named stop, or null once Malin Head is reached. */
  next: { name: string; awayM: number } | null;
};

/** How far along the long walk a total distance reaches. */
export function routeProgress(distanceM: number): RouteProgress {
  let left = Math.max(0, distanceM);
  for (let i = 0; i < LEGS.length; i++) {
    const leg = LEGS[i]!;
    const from = PATH[i]!;
    const to = PATH[i + 1]!;
    if (left < leg) {
      const f = left / leg;
      const at = { lat: from.lat + (to.lat - from.lat) * f, lng: from.lng + (to.lng - from.lng) * f };
      let awayM = leg - left;
      for (let j = i + 1; j < PATH.length; j++) {
        const name = PATH[j]!.name;
        if (name) return { at, next: { name, awayM } };
        awayM += LEGS[j] ?? 0;
      }
      return { at, next: null };
    }
    left -= leg;
  }
  return { at: PATH[PATH.length - 1]!, next: null };
}

const STEPS = 10;
let drawn: { x: number; y: number; m: number }[] | null = null;
/** The long walk as a smooth line in the map's own units, each point knowing how far along it is. */
function routeLine() {
  if (drawn) return drawn;
  const pts = PATH.map(project);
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
      out.push({ x: c(0), y: c(1), m: before + LEGS[i]! * t });
    }
    before += LEGS[i]!;
  }
  const end = pts[pts.length - 1]!;
  out.push({ x: end[0], y: end[1], m: ROUTE_M });
  drawn = out;
  return out;
}

const points = (line: readonly { x: number; y: number }[]) => line.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

/** The long walk for drawing: the part walked, the part ahead, and where the walker stands. */
export function routeDrawing(distanceM: number): { walked: string; ahead: string; at: [number, number] } {
  const line = routeLine();
  const m = Math.max(0, Math.min(ROUTE_M, distanceM));
  let i = line.findIndex((p) => p.m >= m);
  if (i < 0) i = line.length - 1;
  const b = line[i]!;
  const a = line[Math.max(0, i - 1)]!;
  const f = b.m > a.m ? (m - a.m) / (b.m - a.m) : 0;
  const here = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  return { walked: points([...line.slice(0, i), here]), ahead: points([here, ...line.slice(i)]), at: [here.x, here.y] };
}
