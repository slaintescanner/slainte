import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { maltodextrinExample, maltodextrinExampleScore } from "./maltodextrin-example";
import { meetsFoodMinimumData } from "../services/score/foodScore";

describe("verified maltodextrin article example", () => {
  test("manufacturer label computes a real current food score", () => {
    assert.equal(maltodextrinExampleScore?.score, 74);
    assert.equal(maltodextrinExampleScore?.band, "Excellent");
    assert.equal(maltodextrinExample.nutriments.fibre100g, undefined);
  });
  test("an incomplete label cannot qualify for the example score", () => {
    assert.equal(meetsFoodMinimumData({ ...maltodextrinExample, nutriments: {
      ...maltodextrinExample.nutriments, salt100g: undefined,
    } }), false);
  });
});