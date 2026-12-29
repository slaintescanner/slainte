import { expect, test } from "bun:test";

import { walkPhotoData } from "./walk-photos";

test("only a JPEG picture small enough to send is taken", () => {
  expect(walkPhotoData({ uri: "file:///a.jpg", base64: "abc", mimeType: "image/jpeg" })).toBe("data:image/jpeg;base64,abc");
  expect(walkPhotoData({ uri: "file:///a.png", base64: "abc", mimeType: "image/png" })).toBeNull();
  expect(walkPhotoData({ uri: "data:image/jpeg;base64,abc" })).toBe("data:image/jpeg;base64,abc");
  expect(walkPhotoData({ uri: "file:///a.jpg", base64: "a".repeat(6_000_001), mimeType: "image/jpeg" })).toBeNull();
});
