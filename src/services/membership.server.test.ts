import { test } from "node:test";
import assert from "node:assert/strict";
import { membershipFor } from "./membership.server";

type Sub = { status: string; current_period_end: string | null; product_id: string; cancel_at_period_end: boolean; environment: string; created_at: string };

/** A stand-in for the two own-row reads membershipFor makes. */
function db(admin: boolean, subs: Sub[], error: unknown = null) {
  const chain = (result: unknown) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "order"]) q[m] = () => q;
    q["maybeSingle"] = async () => result;
    q["then"] = (resolve: (v: unknown) => void) => resolve(result);
    return q;
  };
  return {
    from: (table: string) => chain(table === "user_roles" ? { data: admin ? { role: "admin" } : null, error: null } : { data: error ? null : subs, error }),
  } as never;
}

const future = new Date(Date.now() + 30 * 86400000).toISOString();
const past = new Date(Date.now() - 86400000).toISOString();
const sub = (over: Partial<Sub>): Sub => ({ status: "active", current_period_end: future, product_id: "slainte_yearly", cancel_at_period_end: false, environment: "live", created_at: past, ...over });

test("an admin is a member for life and has nothing to cancel", async () => {
  const m = await membershipFor(db(true, []), "u", "live");
  assert.deepEqual([m.isMember, m.isAdmin, m.plan, m.renews], [true, true, "lifetime", false]);
});

test("a live yearly membership renews, so account deletion waits for it to be cancelled", async () => {
  const m = await membershipFor(db(false, [sub({})]), "u", "live");
  assert.deepEqual([m.isMember, m.plan, m.renews, m.periodEnd], [true, "yearly", true, future]);
});

test("a cancelled yearly membership with time left still counts, and does not renew", async () => {
  const m = await membershipFor(db(false, [sub({ status: "canceled" })]), "u", "live");
  assert.deepEqual([m.isMember, m.cancelAtPeriodEnd, m.renews], [true, true, false]);
});

test("a lifetime membership never renews", async () => {
  const m = await membershipFor(db(false, [sub({ product_id: "slainte_lifetime", current_period_end: null })]), "u", "live");
  assert.deepEqual([m.isMember, m.plan, m.renews, m.periodEnd], [true, "lifetime", false, null]);
});

test("an expired purchase is not a membership", async () => {
  const m = await membershipFor(db(false, [sub({ current_period_end: past })]), "u", "live");
  assert.deepEqual([m.isMember, m.plan], [false, null]);
});

test("a yearly plan still renews when a newer lifetime purchase sits beside it", async () => {
  const m = await membershipFor(db(false, [sub({ product_id: "slainte_lifetime", current_period_end: null }), sub({})]), "u", "live");
  assert.deepEqual([m.plan, m.renews], ["lifetime", true]);
});

test("a failed membership read throws, so deletion cannot slip through", async () => {
  await assert.rejects(membershipFor(db(false, [], { message: "down" }), "u", "live"));
});

test("a test purchase never unlocks the live app", async () => {
  const m = await membershipFor(db(false, [sub({ product_id: "slainte_lifetime", current_period_end: null, environment: "sandbox" })]), "u", "live");
  assert.deepEqual([m.isMember, m.plan], [false, null]);
});

test("a refunded lifetime purchase gives no access", async () => {
  const m = await membershipFor(db(false, [sub({ product_id: "slainte_lifetime", current_period_end: null, status: "refunded" })]), "u", "live");
  assert.equal(m.isMember, false);
});

test("a gifted lifetime membership keeps its access", async () => {
  const m = await membershipFor(db(false, [sub({ product_id: "slainte_lifetime", current_period_end: null })]), "u", "live");
  assert.deepEqual([m.isMember, m.plan], [true, "lifetime"]);
});
