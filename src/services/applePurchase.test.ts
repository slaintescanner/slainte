import { createHmac } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";

import { appleRows, eventAccounts, TEST_PURCHASE_DAYS } from "./applePurchase";
import { revenueCatSigned } from "./applePurchase.server";
import { summariseMembership, type PurchaseRow } from "./entitlement";

const NOW = Date.parse("2027-01-10T12:00:00Z");
const answer = (entitled: boolean, bought: object[]) => ({
  subscriber: {
    entitlements: entitled ? { slainte_plus: { expires_date: null, product_identifier: "slainte_lifetime" } } : {},
    non_subscriptions: { slainte_lifetime: bought },
  },
});
const buy = (id: string, day: string, sandbox = false) => ({ id, is_sandbox: sandbox, purchase_date: `${day}T09:00:00Z`, store: "app_store" });

/** The membership row the server writes for one of RevenueCat's purchases. */
const asRow = (r: NonNullable<ReturnType<typeof appleRows>>[number]): PurchaseRow => ({
  status: r.status,
  current_period_end: r.endsAt,
  product_id: "slainte_lifetime",
  cancel_at_period_end: false,
  environment: r.environment,
  store: "apple",
});
const member = (rows: ReturnType<typeof appleRows>, now = NOW) => summariseMembership(false, (rows ?? []).map(asRow), "live", now).isMember;

test("buying lifetime in the app gives membership for good", () => {
  const rows = appleRows(answer(true, [buy("a1", "2027-01-10")]), NOW);
  assert.equal(rows?.[0]?.endsAt, null);
  assert.equal(member(rows), true);
  assert.equal(member(rows, NOW + 20 * 365 * 86400000), true);
});

test("a refund ends membership, and buying again after one brings it back", () => {
  assert.equal(member(appleRows(answer(false, [buy("a1", "2027-01-10")]), NOW)), false);
  const again = appleRows(answer(true, [buy("a1", "2027-01-02"), buy("a2", "2027-01-10")]), NOW);
  assert.deepEqual(again?.map((r) => [r.key, r.status]), [["apple_a2", "active"], ["apple_a1", "refunded"]]);
});

test("a test purchase opens the real app for reviewers but lapses, and is never counted as live", () => {
  const rows = appleRows(answer(true, [buy("t1", "2027-01-10", true)]), NOW);
  assert.equal(rows?.[0]?.environment, "sandbox");
  assert.equal(member(rows), true);
  assert.equal(member(rows, NOW + (TEST_PURCHASE_DAYS + 1) * 86400000), false);
});

test("checking a test purchase again later never moves its end", () => {
  const first = appleRows(answer(true, [buy("t1", "2027-01-10", true)]), NOW);
  const later = appleRows(answer(true, [buy("t1", "2027-01-10", true)]), NOW + 20 * 86400000);
  assert.equal(later?.[0]?.endsAt, first?.[0]?.endsAt);
});

test("a website test purchase still never opens the live app", () => {
  const row: PurchaseRow = { status: "active", current_period_end: null, product_id: "slainte_lifetime", cancel_at_period_end: false, environment: "sandbox", store: "web" };
  assert.equal(summariseMembership(false, [row], "live", NOW).isMember, false);
});

test("an answer that is not RevenueCat's changes nothing", () => {
  assert.equal(appleRows(null), null);
  assert.equal(appleRows({ code: 7225 }), null);
});

test("a moved purchase checks both accounts and ignores anonymous phones", () => {
  const a = "4bedb450-8ef2-41e9-b475-0800200c9a66";
  const b = "00005a1c-6091-4f81-be77-f0a83a271ab6";
  assert.deepEqual(eventAccounts({ type: "TRANSFER", transferred_from: [a.toUpperCase(), "$RCAnonymousID:x"], transferred_to: [b] }), [a, b]);
});

test("only RevenueCat's own signature on this exact body, sent just now, is accepted", () => {
  const body = '{"event":{}}';
  const t = Math.floor(NOW / 1000);
  const sign = (secret: string, at = t) => `t=${at},v1=${createHmac("sha256", secret).update(`${at}.${body}`).digest("hex")}`;
  assert.equal(revenueCatSigned(body, sign("s3cret"), "s3cret", NOW), true);
  assert.equal(revenueCatSigned(`${body} `, sign("s3cret"), "s3cret", NOW), false);
  assert.equal(revenueCatSigned(body, sign("other"), "s3cret", NOW), false);
  assert.equal(revenueCatSigned(body, sign("s3cret", t - 900), "s3cret", NOW), false);
  assert.equal(revenueCatSigned(body, null, "s3cret", NOW), false);
});
