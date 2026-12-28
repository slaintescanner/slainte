import { expect, test } from "bun:test";

import { countyAt, countyShapes, LONG_WALKS } from "./ireland";
import { COUNTIES, IRELAND_PROJECTION } from "./ireland-data";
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

test("places in Britain land in their own county", () => {
  expect(countyAt({ lat: 51.5074, lng: -0.1278 })).toBe("London");
  expect(countyAt({ lat: 53.4808, lng: -2.2426 })).toBe("Greater Manchester");
  expect(countyAt({ lat: 50.2632, lng: -5.051 })).toBe("Cornwall");
  expect(countyAt({ lat: 53.959, lng: -1.0815 })).toBe("North Yorkshire");
  expect(countyAt({ lat: 55.9533, lng: -3.1883 })).toBe("Edinburgh");
  expect(countyAt({ lat: 57.4778, lng: -4.2247 })).toBe("Highland");
  expect(countyAt({ lat: 51.4816, lng: -3.1791 })).toBe("South Glamorgan");
  expect(countyAt({ lat: 53.14, lng: -4.27 })).toBe("Gwynedd");
  expect(countyAt({ lat: 53.5, lng: -5.0 })).toBeNull();
});

test("the map draws the same counties the account accepts: 32 Irish, 47 English, 32 Scottish, 8 Welsh", () => {
  expect(countyShapes().map((c) => c.name).sort()).toEqual([...COUNTY_NAMES].sort());
  const count = (land: string) => countyShapes().filter((c) => c.land === land).length;
  expect([count("Ireland"), count("England"), count("Scotland"), count("Wales")]).toEqual([32, 47, 32, 8]);
});

const [irish, british] = LONG_WALKS as [(typeof LONG_WALKS)[number], (typeof LONG_WALKS)[number]];

test("the Irish long walk runs Mizen Head to Malin Head and names the next stop", () => {
  expect(irish.lengthM).toBeGreaterThan(480_000);
  expect(irish.lengthM).toBeLessThan(700_000);
  expect(irish.stops[0]?.name).toBe("Mizen Head");
  expect(irish.stops[irish.stops.length - 1]?.name).toBe("Malin Head");
  expect(irish.progress(0).next?.name).toBe("Killarney");
  expect(irish.progress(100_000).next?.name).toBe("the Cliffs of Moher");
  expect(irish.progress(irish.lengthM + 1).next).toBeNull();
});

test("the British long walk runs Land's End to John o' Groats", () => {
  expect(british.lengthM).toBeGreaterThan(1_200_000);
  expect(british.lengthM).toBeLessThan(1_700_000);
  expect(british.stops[0]?.name).toBe("Land's End");
  expect(british.stops[british.stops.length - 1]?.name).toBe("John o' Groats");
  expect(british.progress(0).next?.name).toBe("Exeter");
  expect(british.progress(british.lengthM + 1).next).toBeNull();
  expect(countyAt(british.bends[0]!)).toBe("Cornwall");
  expect(countyAt(british.bends[british.bends.length - 1]!)).toBe("Highland");
});

test("each long walk stays on its own island at every bend", () => {
  const land = new Map(countyShapes().map((c) => [c.name, c.land]));
  for (const w of LONG_WALKS)
    for (const p of w.bends) {
      const county = countyAt(p);
      expect({ p, on: county ? land.get(county) === "Ireland" : null }).toEqual({ p, on: w.island === "Ireland" });
    }
});

test("each drawn walk starts at its southern end and its marker moves north with distance", () => {
  for (const w of LONG_WALKS) {
    const start = w.drawing(0);
    const half = w.drawing(w.lengthM / 2);
    const end = w.drawing(w.lengthM * 2);
    expect(half.at[1]).toBeGreaterThan(start.at[1]);
    expect(end.at[1]).toBeGreaterThan(half.at[1]);
    expect(end.ahead.length).toBeLessThanOrEqual(2);
    // The line is drawn in longitude and latitude, starting where the walk does.
    expect(countyAt({ lng: start.at[0], lat: start.at[1] })).toBe(countyAt(w.bends[0]!));
    expect(w.stops[0]!.atM).toBe(0);
    expect(w.stops[w.stops.length - 1]!.atM).toBeCloseTo(w.lengthM, 3);
  }
});

test("every county's name sits inside it and has a finer outline for the live map", () => {
  const fine = new Map(COUNTY_DETAIL.map((c) => [c.name, c.rings]));
  for (const c of COUNTIES) {
    const { lon0, lat1, lat0, k } = IRELAND_PROJECTION;
    const place = { lng: lon0 + c.label[0] / (Math.cos((lat0 * Math.PI) / 180) * k), lat: lat1 - c.label[1] / k };
    expect(countyAt(place)).toBe(c.name);
    const rings = fine.get(c.name)!;
    expect(rings[0]!.length).toBeGreaterThanOrEqual(c.rings[0]!.length);
    expect(c.room).toBeGreaterThan(0);
  }
});
