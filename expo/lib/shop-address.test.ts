import { expect, test } from "bun:test";

import { siteLabel } from "./shop-address";

test("the top bar shows the shop's address without https or www", () => {
  expect(siteLabel("https://www.tesco.ie/groceries/en-IE/")).toBe("tesco.ie");
  expect(siteLabel("https://shop.supervalu.ie")).toBe("shop.supervalu.ie");
  expect(siteLabel("https://WWW.Amazon.ie/dp/B000?ref=x")).toBe("amazon.ie");
});

test("a page that is not a web address shows no address", () => {
  expect(siteLabel("about:blank")).toBe("");
  expect(siteLabel("")).toBe("");
});
