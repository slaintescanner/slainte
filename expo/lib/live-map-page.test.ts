import { expect, test } from "bun:test";

import { liveMapPage, mapEvent } from "./live-map-page";
import { COUNTY_NAMES } from "./walk-rule";

test("the live map's page carries every county and closes its scripts only where it means to", () => {
  const page = liveMapPage();
  for (const name of COUNTY_NAMES) expect(page.includes(JSON.stringify(name))).toBe(true);
  expect(page.split("</script>").length - 1).toBe(3);
  expect(page.includes("tiles.openfreemap.org/planet")).toBe(true);
});

test("only the map's own messages are heard", () => {
  expect(mapEvent(JSON.stringify({ slainteMap: 1, type: "county", name: "Clare" }))).toEqual({ slainteMap: 1, type: "county", name: "Clare" } as never);
  expect(mapEvent(JSON.stringify({ type: "county", name: "Clare" }))).toBeNull();
  expect(mapEvent("not json")).toBeNull();
  expect(mapEvent({ slainteMap: 1, type: "county" })).toBeNull();
});
