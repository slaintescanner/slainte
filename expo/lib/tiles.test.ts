import { expect, test } from "bun:test";

import { fit, tilesFor, worldPx } from "./tiles";

const DUBLIN = { lat: 53.3498, lng: -6.2603 };

test("Dublin sits in the tile every street map puts it in", () => {
  const p = worldPx(DUBLIN, 10);
  expect([Math.floor(p.x / 256), Math.floor(p.y / 256)]).toEqual([494, 331]);
});

test("the tiles cover the whole view around the centre", () => {
  const { tiles, originX, originY } = tilesFor(DUBLIN, 16, 390, 500);
  const c = worldPx(DUBLIN, 16);
  expect([c.x - originX, c.y - originY]).toEqual([195, 250]);
  expect(Math.min(...tiles.map((t) => t.left))).toBeLessThanOrEqual(0);
  expect(Math.max(...tiles.map((t) => t.left + 256))).toBeGreaterThanOrEqual(390);
  expect(Math.min(...tiles.map((t) => t.top))).toBeLessThanOrEqual(0);
  expect(Math.max(...tiles.map((t) => t.top + 256))).toBeGreaterThanOrEqual(500);
});

test("a walk around a park is shown whole and close", () => {
  const { zoom, center } = fit([{ lat: 53.336, lng: -6.262 }, { lat: 53.34, lng: -6.256 }], 390, 400);
  expect(zoom).toBeGreaterThanOrEqual(15);
  expect(center.lat).toBeCloseTo(53.338, 3);
});
