import { expect, mock, test } from "bun:test";

mock.module("expo", () => ({ requireOptionalNativeModule: () => null }));
mock.module("react-native", () => ({ Platform: { OS: "ios" } }));

const { walkPhotoData } = await import("./walk-photos");

test("a JPEG is taken as it is, and another kind of picture is left to be converted", () => {
  expect(walkPhotoData({ uri: "file:///a.jpg", base64: "abc", mimeType: "image/jpeg" })).toBe("data:image/jpeg;base64,abc");
  expect(walkPhotoData({ uri: "file:///a.png", base64: "abc", mimeType: "image/png" })).toBeNull();
  expect(walkPhotoData({ uri: "data:image/jpeg;base64,abc" })).toBe("data:image/jpeg;base64,abc");
});
