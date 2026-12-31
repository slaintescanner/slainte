import { expect, test } from "bun:test";

import { sameShopProduct, shopProductId, trolleyPill, trolleyReport } from "./trolley";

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

test("a signed-out shopper is told to sign in to the shop, then carry on", () => {
  const pill = trolleyPill({ kind: "signin" }, "SuperValu");
  expect(pill.title).toBe("Sign in to SuperValu");
  expect(pill.action).toBe("carry-on");
  expect(pill.busy).toBe(false);
});

test("the notice counts products as they go in and can be stopped", () => {
  const pill = trolleyPill({ kind: "filling", at: 2, of: 7, name: "Porridge oats" }, "SuperValu");
  expect(pill.title).toBe("Adding 2 of 7");
  expect(pill.detail).toBe("Porridge oats");
  expect(pill.action).toBe("stop");
});

test("the finished notice sends the shopper to the list only when some are left to pick", () => {
  expect(trolleyPill({ kind: "done", added: 7, picks: 0 }, "SuperValu")).toMatchObject({ title: "7 in your trolley", action: null });
  expect(trolleyPill({ kind: "done", added: 5, picks: 2 }, "SuperValu")).toMatchObject({ detail: "2 left to pick yourself.", action: "show-list" });
});
