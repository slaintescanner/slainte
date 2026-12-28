import { expect, test } from "bun:test";

import { countyAt, countyShapes, ROUTE_M, routeProgress } from "./ireland";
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
  expect(ROUTE_M).toBeLessThan(620_000);
  expect(routeProgress(0).next?.name).toBe("Killarney");
  expect(routeProgress(100_000).next?.name).toBe("the Cliffs of Moher");
  expect(routeProgress(ROUTE_M + 1).next).toBeNull();
});
