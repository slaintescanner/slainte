import { COUNTIES, IRELAND_PROJECTION, IRELAND_SIZE } from "./ireland-data";
import { metres } from "./walk-rule";

/** The island of Ireland as the walk map draws it: 32 counties, and one long route to walk along. */

export { IRELAND_SIZE };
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

let shapes: { name: string; d: string }[] | null = null;
/** Each county as a drawing path. */
export function countyShapes(): { name: string; d: string }[] {
  shapes ??= COUNTIES.map((c) => ({
    name: c.name,
    d: c.rings
      .map((r) => {
        let d = "";
        for (let i = 0; i < r.length; i += 2) d += `${i === 0 ? "M" : "L"}${r[i]} ${r[i + 1]}`;
        return `${d}Z`;
      })
      .join(""),
  }));
  return shapes;
}

/** The long walk: the island end to end, by places people know. */
export const ROUTE: readonly (Place & { name: string })[] = [
  { name: "Mizen Head", lat: 51.4497, lng: -9.8189 },
  { name: "Killarney", lat: 52.0599, lng: -9.5044 },
  { name: "the Cliffs of Moher", lat: 52.9715, lng: -9.4309 },
  { name: "Galway", lat: 53.2707, lng: -9.0568 },
  { name: "Croagh Patrick", lat: 53.7595, lng: -9.6584 },
  { name: "Sligo", lat: 54.2766, lng: -8.4761 },
  { name: "Malin Head", lat: 55.381, lng: -7.3737 },
];

const LEGS = ROUTE.slice(1).map((stop, i) => metres(ROUTE[i]!, stop));
export const ROUTE_M = LEGS.reduce((a, b) => a + b, 0);

export type RouteProgress = {
  /** Where the walker has got to along the route. */
  at: Place;
  /** The route as far as they have walked it, for drawing. */
  walked: Place[];
  /** The next named stop, or null once Malin Head is reached. */
  next: { name: string; awayM: number } | null;
};

/** How far along the long walk a total distance reaches. */
export function routeProgress(distanceM: number): RouteProgress {
  let left = Math.max(0, distanceM);
  const walked: Place[] = [ROUTE[0]!];
  for (let i = 0; i < LEGS.length; i++) {
    const leg = LEGS[i]!;
    const from = ROUTE[i]!;
    const to = ROUTE[i + 1]!;
    if (left < leg) {
      const f = left / leg;
      const at = { lat: from.lat + (to.lat - from.lat) * f, lng: from.lng + (to.lng - from.lng) * f };
      walked.push(at);
      return { at, walked, next: { name: to.name, awayM: leg - left } };
    }
    left -= leg;
    walked.push(to);
  }
  return { at: ROUTE[ROUTE.length - 1]!, walked, next: null };
}
