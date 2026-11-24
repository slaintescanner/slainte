import { describe, expect, it } from "bun:test";
import { resolveFoodCategory } from "./nutriScore2023";

describe("beverage category", () => {
  it("bread with a plant based foods and beverages tag is not a drink", () => {
    expect(resolveFoodCategory("wheat breads", ["plant based foods and beverages", "breads"])).toBe("general");
  });
  it("steak and watercress are not drinks", () => {
    expect(resolveFoodCategory("steak", ["watercress"])).toBe("general");
  });
  it("soft drinks are still drinks", () => {
    expect(resolveFoodCategory("carbonated drinks", ["plant based foods and beverages", "sodas"])).toBe("beverage");
  });
});
