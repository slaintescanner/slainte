import { expect, test } from "bun:test";
import { createShopPhotoFallback } from "./shop-photo-fallback";

test("a name miss during page reading waits then reads the latest photos once", () => {
  let busy = true;
  const reads: string[] = [];
  const gate = createShopPhotoFallback<string>(() => !busy, (photos) => reads.push(photos));
  gate.request("first photos");
  gate.request("full carousel");
  expect(reads).toEqual([]);
  busy = false;
  gate.flush();
  gate.request("another report");
  gate.flush();
  expect(reads).toEqual(["full carousel"]);
});

test("a page that scores from text before the queue drains does not pay for photos", () => {
  let busy = true;
  let rank = 0;
  const reads: string[] = [];
  const gate = createShopPhotoFallback<string>(() => !busy && rank === 0, (photos) => reads.push(photos));
  gate.request("label");
  rank = 3;
  busy = false;
  gate.flush();
  expect(reads).toEqual([]);
});

test("leaving a page cancels its pending photo read", () => {
  let stale = false;
  let busy = true;
  const reads: string[] = [];
  const gate = createShopPhotoFallback<string>(() => !stale && !busy, (photos) => reads.push(photos));
  gate.request("old page label");
  stale = true;
  busy = false;
  gate.flush();
  expect(reads).toEqual([]);
});