/** Where map tiles sit on screen. Web Mercator, the layout every street map tile uses. */

export const TILE = 256;
export type Place = { lat: number; lng: number };

/** A place in pixels on the whole-world map at this zoom. */
export function worldPx(p: Place, zoom: number): { x: number; y: number } {
  const n = TILE * 2 ** zoom;
  const lat = Math.max(-85, Math.min(85, p.lat));
  const s = Math.sin((lat * Math.PI) / 180);
  return { x: ((p.lng + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
}

export type TileSpot = { key: string; z: number; x: number; y: number; left: number; top: number };

/** The tiles that cover a view centred on a place, and the world pixel at the view's top left. */
export function tilesFor(center: Place, zoom: number, width: number, height: number): { originX: number; originY: number; tiles: TileSpot[] } {
  const c = worldPx(center, zoom);
  const originX = c.x - width / 2;
  const originY = c.y - height / 2;
  const count = 2 ** zoom;
  const tiles: TileSpot[] = [];
  for (let ty = Math.floor(originY / TILE); ty * TILE < originY + height; ty++) {
    if (ty < 0 || ty >= count) continue;
    for (let tx = Math.floor(originX / TILE); tx * TILE < originX + width; tx++) {
      const x = ((tx % count) + count) % count;
      tiles.push({ key: `${zoom}/${tx}/${ty}`, z: zoom, x, y: ty, left: tx * TILE - originX, top: ty * TILE - originY });
    }
  }
  return { originX, originY, tiles };
}

/** The centre and closest zoom that keep every place inside the view, with room around them. */
export function fit(places: readonly Place[], width: number, height: number, pad = 40): { center: Place; zoom: number } {
  const first = places[0];
  if (!first) return { center: { lat: 53.4, lng: -7.9 }, zoom: 6 };
  let south = first.lat, north = first.lat, west = first.lng, east = first.lng;
  for (const p of places) {
    south = Math.min(south, p.lat);
    north = Math.max(north, p.lat);
    west = Math.min(west, p.lng);
    east = Math.max(east, p.lng);
  }
  const center = { lat: (south + north) / 2, lng: (west + east) / 2 };
  for (let zoom = 17; zoom > 6; zoom--) {
    const a = worldPx({ lat: north, lng: west }, zoom);
    const b = worldPx({ lat: south, lng: east }, zoom);
    if (b.x - a.x <= width - 2 * pad && b.y - a.y <= height - 2 * pad) return { center, zoom };
  }
  return { center, zoom: 6 };
}
