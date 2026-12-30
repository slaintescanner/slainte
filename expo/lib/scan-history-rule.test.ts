import { expect, test } from "bun:test";

import { mergeScanHistory, removedElsewhere } from "./scan-history-rule";

test("older phone-only scans remain visible beside the account history", () => {
  const account = { barcode: "account", at: "2026-12-20" };
  const phone = { barcode: "guest", at: "2026-12-19" };
  expect(mergeScanHistory([account], [phone])).toEqual([account, phone]);
});

test("an account scan takes precedence over its phone copy", () => {
  const account = { barcode: "same", at: "2026-12-19" };
  expect(mergeScanHistory([account], [{ barcode: "same", at: "2026-12-20" }])).toEqual([account]);
});

test("phone-only scans remain newest first", () => {
  expect(mergeScanHistory([], [{ barcode: "old", at: "2026-12-18" }, { barcode: "new", at: "2026-12-20" }]).map((s) => s.barcode)).toEqual(["new", "old"]);
});

test("a scan deleted on the website does not come back on the phone", () => {
  expect(removedElsewhere(["a", "b"], ["a"], [])).toEqual(["b"]);
});

test("a scan not yet sent, one never on the account, and a full list are left alone", () => {
  expect(removedElsewhere(["a", "b"], ["a"], ["b"])).toEqual([]);
  expect(removedElsewhere([], ["a"], [])).toEqual([]);
  expect(removedElsewhere(["old"], Array.from({ length: 200 }, (_, i) => String(i)), [])).toEqual([]);
});
