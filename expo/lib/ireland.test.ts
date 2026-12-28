import { expect, test } from "bun:test";

import { countyAt, countyShapes, frame, ROUTE, ROUTE_BENDS, ROUTE_M, routeDrawing, routeProgress } from "./ireland";
import { COUNTIES } from "./ireland-data";
import { COUNTY_DETAIL } from "./ireland-detail";
import { COUNTY_NAMES } from "./walk-rule";

test("places land in their own county", () => {
  expect(countyAt({ lat: 53.3498, lng: -6.2603 })).toBe("Dublin");
  expect(countyAt({ lat: 51.8985, lng: -8.4756 })).toBe("Cork");
  expect(countyAt({ lat: 53.2707, lng: -9.0568 })).toBe("Galway");
  expect(countyAt({ lat: 54.5973, lng: -5.9301 })).toBe("Antrim");
  expect(countyAt({ lat: 54.9966, lng: -7.3086 })).toBe("Derry");
  expect(countyAt({ lat: 52.6638, lng: -8.6267 })).toBe("Limerick");
  expect(countyAt({ lat: 53.0, lng: -12.0 })).toBeNull();
});

test("the map draws the same 32 counties the account accepts", () => {
  expect(countyShapes().map((c) => c.name).sort()).toEqual([...COUNTY_NAMES].sort());
});

test("the long walk runs Mizen Head to Malin Head and names the next stop", () => {
  expect(ROUTE_M).toBeGreaterThan(480_000);
  expect(ROUTE_M).toBeLessThan(700_000);
  expect(ROUTE[0]?.name).toBe("Mizen Head");
  expect(ROUTE[ROUTE.length - 1]?.name).toBe("Malin Head");
  expect(routeProgress(0).next?.name).toBe("Killarney");
  expect(routeProgress(100_000).next?.name).toBe("the Cliffs of Moher");
  expect(routeProgress(ROUTE_M + 1).next).toBeNull();
});

test("the long walk stays on the island at every bend", () => {
  for (const p of ROUTE_BENDS) expect(countyAt(p)).not.toBeNull();
});

test("the drawn walk starts at Mizen Head and its marker moves north with distance", () => {
  const start = routeDrawing(0);
  const half = routeDrawing(ROUTE_M / 2);
  const end = routeDrawing(ROUTE_M * 2);
  expect(half.at[1]).toBeLessThan(start.at[1]);
  expect(end.at[1]).toBeLessThan(half.at[1]);
  expect(end.ahead.split(" ").length).toBeLessThanOrEqual(2);
});

test("every county's name sits inside it and has a finer outline for its own screen", () => {
  const fine = new Map(COUNTY_DETAIL.map((c) => [c.name, c.rings]));
  for (const c of COUNTIES) {
    const k = 80;
    const place = { lng: -10.75 + c.label[0] / (Math.cos((53.4 * Math.PI) / 180) * k), lat: 55.5 - c.label[1] / k };
    expect(countyAt(place)).toBe(c.name);
    const rings = fine.get(c.name)!;
    expect(rings[0]!.length).toBeGreaterThan(c.rings[0]!.length);
    const box = frame(rings, 0.1, 1);
    expect(box.w).toBeCloseTo(box.h);
    expect(c.label[0]).toBeGreaterThan(box.x);
    expect(c.label[0]).toBeLessThan(box.x + box.w);
  }
});
