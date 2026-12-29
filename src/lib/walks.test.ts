import { test } from "node:test";
import assert from "node:assert/strict";

import { elevationGain, groundSamples, kmSplits, newGround, streakDays, walkFigures, type WalkReading } from "./walks";

// About 111 m of northing per 0.001 degree of latitude.
const line = (fromLat: number, toLat: number, n: number, t0: number, seg = 0): WalkReading[] =>
  Array.from({ length: n }, (_, i) => ({ lat: fromLat + ((toLat - fromLat) * i) / (n - 1), lng: -9.65, t: t0 + i * 10_000, seg }));

test("a pause adds no distance and no moving time", () => {
  const first = line(52.68, 52.685, 60, 1_700_000_000_000, 0);
  // Resumed twenty minutes later, 300 m further on.
  const second = line(52.688, 52.693, 60, 1_700_000_000_000 + 60 * 10_000 + 1_200_000, 1);
  const f = walkFigures([...first, ...second]);
  assert.ok(Math.abs(f.distanceM - 1112) < 12, String(f.distanceM));
  assert.equal(f.movingS, 1180);
  assert.ok(f.durationS > 2300);
});

test("walking the same road again explores nothing new, and an out-and-back counts once", () => {
  const out = line(52.68, 52.689, 100, 1_700_000_000_000);
  const back = line(52.689, 52.68, 100, 1_700_000_000_000 + 1_000_000);
  const samples = groundSamples(walkFigures([...out, ...back]).track);
  const first = newGround(samples, new Set());
  assert.ok(first.metres > 900 && first.metres < 1150, String(first.metres));
  const again = newGround(samples, new Set(first.cells));
  assert.equal(again.metres, 0);
  assert.equal(again.cells.length, 0);
});

test("kilometre splits use moving time and keep what is left over", () => {
  const splits = kmSplits(line(52.68, 52.7025, 251, 1_700_000_000_000));
  assert.equal(splits.length, 3);
  assert.equal(splits[0]!.m, 1000);
  assert.ok(Math.abs(splits[0]!.s - 1000) < 15, String(splits[0]!.s));
  assert.ok(splits[2]!.m > 400 && splits[2]!.m < 600);
});

test("climb ignores jitter and needs altitude on most readings", () => {
  const flat = line(52.68, 52.69, 100, 1_700_000_000_000).map((p, i) => ({ ...p, alt: 20 + (i % 2) }));
  assert.equal(elevationGain(flat), 0);
  const hill = line(52.68, 52.69, 100, 1_700_000_000_000).map((p, i) => ({ ...p, alt: 20 + i }));
  const gain = elevationGain(hill)!;
  assert.ok(gain > 85 && gain <= 99, String(gain));
  assert.equal(elevationGain(line(52.68, 52.69, 100, 1_700_000_000_000)), null);
});

test("a streak runs back from today or yesterday and stops at a missed day", () => {
  assert.equal(streakDays(["2026-12-28", "2026-12-27", "2026-12-26", "2026-12-24"], "2026-12-28"), 3);
  assert.equal(streakDays(["2026-12-27", "2026-12-26"], "2026-12-28"), 2);
  assert.equal(streakDays(["2026-12-25"], "2026-12-28"), 0);
  assert.equal(streakDays([], "2026-12-28"), 0);
});
