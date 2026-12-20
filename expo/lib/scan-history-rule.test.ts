import { expect, test } from "bun:test";

import { mergeScanHistory } from "./scan-history-rule";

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