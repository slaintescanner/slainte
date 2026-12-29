import { expect, test } from "bun:test";

import * as site from "../../src/lib/walks";
import * as phone from "./walk-rule";
import { areaText, distanceText, durationText } from "./walk-rule";

test("the phone works a walk out the same way the account does", () => {
  for (const key of ["LOOP_CLOSE_M", "LOOP_MIN_DISTANCE_M", "LOOP_MIN_AREA_M2", "MAX_SPEED_MPS", "MIN_STEP_M", "MIN_WALK_M", "KEPT_POINTS"] as const)
    expect(phone[key]).toBe(site[key]);
  expect(phone.COUNTY_NAMES).toEqual(site.COUNTY_NAMES);
  // A wobbly lap of about 1.3 km with a jump in the middle.
  const points = Array.from({ length: 200 }, (_, i) => {
    const a = (i / 199) * 2 * Math.PI;
    return { lat: 53.3382 + 0.002 * Math.sin(a) + (i === 90 ? 0.01 : 0), lng: -6.2591 + 0.003 * Math.cos(a), t: 1_700_000_000_000 + i * 6000 };
  });
  expect(phone.cleanTrack(points)).toEqual(site.cleanTrack(points));
  expect(phone.summarise(phone.cleanTrack(points))).toEqual(site.summarise(site.cleanTrack(points)));
  expect(phone.summarise(phone.cleanTrack(points)).isLoop).toBe(true);
  // The same lap in two stretches with a pause between them, climbing as it goes.
  const paused = points.map((p, i) => ({ ...p, t: p.t + (i >= 100 ? 900_000 : 0), seg: i >= 100 ? 1 : 0, alt: 10 + i / 4 }));
  const mine = phone.walkFigures(paused);
  expect(mine).toEqual(site.walkFigures(paused));
  expect(mine.durationS - mine.movingS).toBeGreaterThan(890);
  expect(phone.elevationGain(mine.track)).toBe(site.elevationGain(mine.track));
});

test("figures read the way people say them", () => {
  expect(distanceText(850.4)).toBe("850 m");
  expect(distanceText(1240)).toBe("1.24 km");
  expect(durationText(725)).toBe("12:05");
  expect(durationText(3725)).toBe("1:02:05");
  expect(areaText(4200)).toBe("4,200 m²");
  expect(areaText(90_000)).toBe("9 hectares");
});
