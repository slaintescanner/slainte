import { test } from "node:test";
import assert from "node:assert/strict";

import { appleRows } from "./applePurchase";
import { applePurchaseOpenFor } from "./applePurchase.server";
import { summariseMembership } from "./entitlement";

const TESTER = "11111111-2222-4333-8444-555555555555";
const OTHER = "99999999-2222-4333-8444-555555555555";
const KEYS = { REVENUECAT_SECRET_KEY: "sk", REVENUECAT_IOS_PUBLIC_KEY: "appl_pk" };

test("with no mode set, buying is closed even with both keys in place", () => {
  assert.equal(applePurchaseOpenFor(TESTER, KEYS), false);
  assert.equal(applePurchaseOpenFor(TESTER, { ...KEYS, APPLE_PURCHASE_TEST_USERS: TESTER }), false);
});

test("mode off, or a mode that is not one of the three, keeps buying closed with both keys in place", () => {
  for (const mode of ["off", "", "on", "true", "LIVE!", "production"]) {
    assert.equal(applePurchaseOpenFor(TESTER, { ...KEYS, APPLE_PURCHASE_MODE: mode, APPLE_PURCHASE_TEST_USERS: TESTER }), false, mode);
  }
});

test("sandbox mode is closed to accounts that are not named, to nobody signed in, and when no account is named", () => {
  const sandbox = { ...KEYS, APPLE_PURCHASE_MODE: "sandbox", APPLE_PURCHASE_TEST_USERS: TESTER };
  assert.equal(applePurchaseOpenFor(OTHER, sandbox), false);
  assert.equal(applePurchaseOpenFor(null, sandbox), false);
  assert.equal(applePurchaseOpenFor(TESTER, { ...KEYS, APPLE_PURCHASE_MODE: "sandbox" }), false);
  assert.equal(applePurchaseOpenFor(TESTER, { ...KEYS, APPLE_PURCHASE_MODE: "sandbox", APPLE_PURCHASE_TEST_USERS: " , " }), false);
  // An email, a wildcard or a partial id never names an account.
  assert.equal(applePurchaseOpenFor(TESTER, { ...KEYS, APPLE_PURCHASE_MODE: "sandbox", APPLE_PURCHASE_TEST_USERS: "tester@example.com,*,11111111" }), false);
});

test("sandbox mode opens buying for a named test account only", () => {
  const sandbox = { ...KEYS, APPLE_PURCHASE_MODE: "sandbox", APPLE_PURCHASE_TEST_USERS: `${OTHER.toUpperCase()}, ${TESTER}` };
  assert.equal(applePurchaseOpenFor(TESTER, sandbox), true);
  assert.equal(applePurchaseOpenFor(OTHER, sandbox), true);
  assert.equal(applePurchaseOpenFor("77777777-2222-4333-8444-555555555555", sandbox), false);
});

test("live mode opens buying for signed-in accounts only when it is set outright and both keys exist", () => {
  assert.equal(applePurchaseOpenFor(OTHER, { ...KEYS, APPLE_PURCHASE_MODE: "live" }), true);
  assert.equal(applePurchaseOpenFor(null, { ...KEYS, APPLE_PURCHASE_MODE: "live" }), false);
  assert.equal(applePurchaseOpenFor(OTHER, { APPLE_PURCHASE_MODE: "live", REVENUECAT_SECRET_KEY: "sk" }), false);
  assert.equal(applePurchaseOpenFor(OTHER, { APPLE_PURCHASE_MODE: "live" }), false);
});

test("a test purchase is stored as a test row that lapses, so it is never a paid live place or lasting live access", () => {
  const now = Date.parse("2027-01-10T12:00:00Z");
  const rows = appleRows(
    {
      subscriber: {
        entitlements: { slainte_plus: { expires_date: null } },
        non_subscriptions: { slainte_lifetime: [{ id: "t1", is_sandbox: true, purchase_date: "2027-01-10T09:00:00Z", store: "app_store" }] },
      },
    },
    now,
  );
  assert.equal(rows?.length, 1);
  const row = rows?.[0];
  // The launch places count rows whose environment is live; this one is not.
  assert.equal(row?.environment, "sandbox");
  assert.notEqual(row?.endsAt, null);
  const stored = { status: "active", current_period_end: row?.endsAt ?? null, product_id: "slainte_lifetime", cancel_at_period_end: false, environment: "sandbox", store: "apple" };
  assert.equal(summariseMembership(false, [stored], "live", now + 31 * 86400000).isMember, false);
  // Without its end date, a test row gives the live app nothing at all.
  assert.equal(summariseMembership(false, [{ ...stored, current_period_end: null }], "live", now).isMember, false);
});
