import { expect, test } from "bun:test";
import { tidyName } from "./tidy-name";

test("a lower-case name gets its capitals, a pack's own casing is kept", () => {
  expect(tidyName("organic porridge oats")).toBe("Organic Porridge Oats");
  expect(tidyName("flahavans")).toBe("Flahavans");
  expect(tidyName("salt & vinegar (multipack)")).toBe("Salt & Vinegar (Multipack)");
  expect(tidyName("O'Donnells of Tipperary")).toBe("O'Donnells of Tipperary");
  expect(tidyName("úll glas")).toBe("Úll Glas");
});
