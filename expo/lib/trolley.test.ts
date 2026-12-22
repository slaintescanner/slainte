import { expect, test } from "bun:test";

import { sameShopProduct, shopProductId, trolleyReport } from "./trolley";

test("reads the shop's product number from either form of its address", () => {
  expect(shopProductId("https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1404574000")).toBe("1404574000");
  expect(shopProductId("https://shop.supervalu.ie/sm/delivery/rsid/5550/product/supervalu-chickpeas-400-g-id-1404574000?x=1")).toBe("1404574000");
  expect(shopProductId("https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=oats")).toBeNull();
});

test("the short list address and the shop's full address are the same product", () => {
  expect(
    sameShopProduct(
      "https://shop.supervalu.ie/sm/delivery/rsid/5550/product/p-id-1404574000",
      "https://shop.supervalu.ie/sm/delivery/rsid/5550/product/supervalu-chickpeas-400-g-id-1404574000",
    ),
  ).toBe(true);
  expect(sameShopProduct("https://shop.supervalu.ie/product/a-id-1404574000", "https://shop.supervalu.ie/product/a-id-1404574001")).toBe(false);
  expect(sameShopProduct("https://shop.supervalu.ie/", "https://shop.supervalu.ie/")).toBe(false);
});

test("only a trolley message with a known state is a report", () => {
  expect(trolleyReport('{"slainte":3,"id":"1404574000","state":"signin"}')).toEqual({ id: "1404574000", state: "signin" });
  expect(trolleyReport('{"slainte":1,"url":"https://x"}')).toBeNull();
  expect(trolleyReport('{"slainte":3,"id":"1","state":"paid"}')).toBeNull();
  expect(trolleyReport("not json")).toBeNull();
});
