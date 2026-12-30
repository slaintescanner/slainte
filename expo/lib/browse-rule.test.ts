import { expect, test } from "bun:test";

import { hasLabelTalk, webAddress } from "./browse-rule";

test("a typed address opens securely and anything else is searched for", () => {
  expect(webAddress("hollandandbarrett.ie")).toBe("https://hollandandbarrett.ie");
  expect(webAddress(" http://www.lidl.ie/p/oats?x=1 ")).toBe("https://www.lidl.ie/p/oats?x=1");
  expect(webAddress("protein bars ireland")).toBe("https://duckduckgo.com/?q=protein%20bars%20ireland");
  expect(webAddress("oats")).toBe("https://duckduckgo.com/?q=oats");
  expect(webAddress("  ")).toBeNull();
});

test("a script is never opened as an address", () => {
  expect(webAddress("javascript:alert(1)")).toStartWith("https://duckduckgo.com/");
  expect(webAddress("file:///etc/passwd")).toStartWith("https://duckduckgo.com/");
});

test("only a product page that lists what is inside is sent to be scored", () => {
  expect(hasLabelTalk({ product: true, name: "Oat bar", text: "Ingredients: oats, honey" })).toBe(true);
  expect(hasLabelTalk({ product: true, name: "55 inch TV", text: "HDMI ports, 4K" })).toBe(false);
  expect(hasLabelTalk({ product: false, name: "Porridge recipe", text: "Ingredients: oats" })).toBe(false);
});
