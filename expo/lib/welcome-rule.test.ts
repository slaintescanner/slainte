import { expect, test } from "bun:test";

import { shouldShowWelcome } from "./welcome-rule";

test("a fresh install with no session shows the welcome", () => {
  expect(shouldShowWelcome({ seen: false, signedIn: false, hasScans: false })).toBe(true);
});

test("the welcome shows once", () => {
  expect(shouldShowWelcome({ seen: true, signedIn: false, hasScans: false })).toBe(false);
});

test("a signed-in person is never sent through the welcome", () => {
  expect(shouldShowWelcome({ seen: false, signedIn: true, hasScans: false })).toBe(false);
});

test("a returning guest with scans on the phone is never sent through the welcome", () => {
  expect(shouldShowWelcome({ seen: false, signedIn: false, hasScans: true })).toBe(false);
});
