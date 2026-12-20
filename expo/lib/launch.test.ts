import { expect, test } from "bun:test";

import { launchScreen } from "./launch";

test("nothing is shown until the saved session has been checked", () => {
  expect(launchScreen({ checking: true, signedIn: false })).toBe("checking");
  expect(launchScreen({ checking: true, signedIn: true })).toBe("checking");
});

test("a signed-out person opens on the welcome", () => {
  expect(launchScreen({ checking: false, signedIn: false })).toBe("welcome");
});

test("a saved session skips the welcome and opens Home", () => {
  expect(launchScreen({ checking: false, signedIn: true })).toBe("home");
});
