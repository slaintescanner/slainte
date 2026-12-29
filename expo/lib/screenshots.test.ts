import { describe, expect, it, mock } from "bun:test";

mock.module("expo", () => ({ requireOptionalNativeModule: () => null }));
mock.module("react-native", () => ({ Platform: { OS: "ios" } }));

const { screenshotData } = await import("./screenshots");

describe("screenshotData", () => {
  it("keeps the picked image's own type", () => {
    expect(screenshotData({ uri: "file:///a.png", base64: "AAAA", mimeType: "image/png" })).toBe("data:image/png;base64,AAAA");
    expect(screenshotData({ uri: "file:///a.jpg", base64: "AAAA" })).toBe("data:image/jpeg;base64,AAAA");
  });

  it("has nothing to send for an image without its picture", () => {
    expect(screenshotData({ uri: "file:///a.png" })).toBeNull();
  });
});
