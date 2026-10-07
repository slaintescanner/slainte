import { describe, expect, test } from "bun:test";
import { maltodextrinExample, maltodextrinExampleScore } from "./maltodextrin-example";
import { meetsFoodMinimumData } from "../services/score/foodScore";

describe("verified maltodextrin article example", () => {
  test("manufacturer label computes a real current food score", () => {
    expect(maltodextrinExampleScore?.score).toBe(78);
    expect(maltodextrinExampleScore?.band).toBe("Excellent");
    expect(maltodextrinExample.nutriments.fibre100g).toBeUndefined();
  });
  test("an incomplete label cannot qualify for the example score", () => {
    expect(meetsFoodMinimumData({ ...maltodextrinExample, nutriments: {
      ...maltodextrinExample.nutriments, salt100g: undefined,
    } })).toBe(false);
  });
});