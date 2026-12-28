import assert from "node:assert/strict";
import { test } from "node:test";

import {
  acceptPoint,
  cleanTrack,
  COUNTY_NAMES,
  metres,
  summarise,
  thin,
  type WalkPoint,
} from "./walks";

// A square of roughly `side` metres walked from St Stephen's Green, one point every 10 m at 1.4 m/s.
function square(side: number, close = true): WalkPoint[] {
  const lat0 = 53.3382,
    lng0 = -6.2591;
  const dLat = side / 111195,
    dLng = side / (111195 * Math.cos((lat0 * Math.PI) / 180));
  const corners = [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 0],
    [close ? 0 : 0.5, 0],
  ] as const;
  const out: WalkPoint[] = [];
  let t = 1_700_000_000_000;
  for (let c = 0; c < corners.length - 1; c++) {
    const [a, b] = [corners[c]!, corners[c + 1]!];
    const steps = Math.round(side / 10);
    for (let i = 0; i < steps; i++) {
      out.push({
        lat: lat0 + (a[0] + ((b[0] - a[0]) * i) / steps) * dLat,
        lng: lng0 + (a[1] + ((b[1] - a[1]) * i) / steps) * dLng,
        t,
      });
      t += 7000;
    }
  }
  const end = corners[corners.length - 1]!;
  out.push({ lat: lat0 + end[0] * dLat, lng: lng0 + end[1] * dLng, t });
  return out;
}

test("Dublin to Cork is about 220 km", () => {
  const d = metres({ lat: 53.3498, lng: -6.2603 }, { lat: 51.8985, lng: -8.4756 });
  assert.ok(d > 215_000 && d < 225_000, String(d));
});

test("a 300 m square walked back to its start is a loop that claims about 9 hectares", () => {
  const s = summarise(cleanTrack(square(300)));
  assert.equal(s.isLoop, true);
  assert.ok(Math.abs(s.distanceM - 1200) < 15, String(s.distanceM));
  assert.ok(Math.abs(s.areaM2 - 90_000) < 2000, String(s.areaM2));
});

test("finishing within 200 m of the start closes the loop, further away does not", () => {
  assert.equal(summarise(cleanTrack(square(300, false))).isLoop, true); // ends 150 m short
  assert.equal(summarise(cleanTrack(square(600, false))).isLoop, false); // ends 300 m short
  assert.equal(summarise(cleanTrack(square(600, false))).areaM2, 0);
});

test("a short lap of the garden claims nothing", () => {
  assert.equal(summarise(cleanTrack(square(20))).isLoop, false);
});

test("jitter and jumps are left off the track", () => {
  const a: WalkPoint = { lat: 53.3382, lng: -6.2591, t: 0 };
  assert.equal(acceptPoint(a, { lat: 53.33821, lng: -6.2591, t: 5000 }), false); // about 1 m
  assert.equal(acceptPoint(a, { lat: 53.3392, lng: -6.2591, t: 5000 }), false); // 111 m in 5 s
  assert.equal(acceptPoint(a, { lat: 53.3383, lng: -6.2591, t: 8000 }), true); // 11 m in 8 s
});

test("thinning keeps both ends", () => {
  const points = Array.from({ length: 1000 }, (_, i) => i);
  const kept = thin(points, 250);
  assert.equal(kept.length, 250);
  assert.deepEqual([kept[0], kept[249]], [0, 999]);
});

test("there are 32 Irish and 87 British counties, none twice", () =>
  assert.equal(new Set(COUNTY_NAMES).size, 119));
