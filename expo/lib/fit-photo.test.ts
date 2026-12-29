import { expect, mock, test } from "bun:test";

mock.module("expo", () => ({ requireOptionalNativeModule: () => null }));
mock.module("react-native", () => ({ Platform: { OS: "ios" } }));

const { firstFit, fitPhotos, MAX_SEND_CHARS, STEPS } = await import("./fit-photo");

test("a full request of pictures stays under the server's 1 MB", () => {
  expect(MAX_SEND_CHARS).toBeLessThan(1 << 20);
});

test("a large picture is sent at the sharpest size that fits", async () => {
  expect((await firstFit(async (s) => "a".repeat(s.edge * 500), 850_000))?.length).toBe(800_000);
  expect(await firstFit(async (s) => "a".repeat(s.edge * 500), 100)).toBeNull();
  expect(STEPS[0].edge).toBeGreaterThan(STEPS[STEPS.length - 1]!.edge);
});

test("pictures that fit together are sent untouched, and ones that do not are refused where they cannot be shrunk", async () => {
  const small = { uri: "file:///a.jpg", data: "a".repeat(300_000) };
  expect(await fitPhotos([small, small, small])).toEqual([small.data, small.data, small.data]);
  expect(await fitPhotos([small, small, small, small])).toBeNull();
});
