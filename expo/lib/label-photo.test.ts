import { expect, test } from "bun:test";

import { labelPhotoData, labelPictureSize } from "./label-photo";

test("picks the smallest picture that still reads a label", () => {
  expect(labelPictureSize(["3840x2160", "1920x1080", "1280x720", "640x480", "Photo", "High"])).toBe("1920x1080");
  expect(labelPictureSize(["1080x1920", "4000x3000"])).toBe("1080x1920");
});

test("leaves the camera's own size when none is listed that fits", () => {
  expect(labelPictureSize(["640x480", "Photo"])).toBeUndefined();
  expect(labelPictureSize([])).toBeUndefined();
});

test("a photo is sent as a JPEG, and none is sent when the camera gave none", () => {
  expect(labelPhotoData("abc")).toBe("data:image/jpeg;base64,abc");
  expect(labelPhotoData(undefined)).toBeNull();
});
