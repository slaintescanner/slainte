import { expect, test } from "bun:test";

import { afterSend, worthRetrying } from "./scan-queue-rule";

const scan = (barcode: string, at = "2026-12-30T10:00:00.000Z") => ({ ownerId: "u1", barcode, at });

test("a scan that got no answer or a server error waits for another try", () => {
  expect(worthRetrying(null)).toBe(true);
  expect(worthRetrying(503)).toBe(true);
  expect(worthRetrying(401)).toBe(true);
});

test("a scan the server refuses is dropped rather than retried for ever", () => {
  expect(worthRetrying(400)).toBe(false);
  expect(worthRetrying(404)).toBe(false);
});

test("sent scans leave the queue and scans added meanwhile stay", () => {
  const sent = scan("5391528040292");
  const late = scan("5011308000017", "2026-12-30T10:05:00.000Z");
  expect(afterSend([sent, late], [sent])).toEqual([late]);
});

test("another person's waiting scans are untouched", () => {
  const other = { ...scan("5391528040292"), ownerId: "u2" };
  expect(afterSend([other], [scan("5391528040292")])).toEqual([other]);
});
