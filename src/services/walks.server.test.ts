import { test } from "node:test";
import assert from "node:assert/strict";
import { walkMapOpen, walkMapOpenFor } from "./walks.server";

/** A stand-in for the person's own role read. */
function db(walker: boolean, error: unknown = null) {
  let reads = 0;
  const q: Record<string, unknown> = {};
  for (const m of ["select", "eq"]) q[m] = () => q;
  q["maybeSingle"] = async () => {
    reads++;
    return { data: !error && walker ? { role: "walker" } : null, error };
  };
  return { client: { from: () => q } as never, reads: () => reads };
}

const admin = { isAdmin: true, isMember: true };
const member = { isAdmin: false, isMember: true };
const visitor = { isAdmin: false, isMember: false };

test("walking opens to admins and to every member, and to nobody else", () => {
  assert.equal(walkMapOpenFor(admin, false), true);
  assert.equal(walkMapOpenFor(member, true), true);
  assert.equal(walkMapOpenFor(member, false), true);
  assert.equal(walkMapOpenFor(visitor, true), false);
});

test("a member gets walking without the walker role or being an admin", async () => {
  assert.equal(await walkMapOpen(db(true).client, "u", member), true);
  assert.equal(await walkMapOpen(db(false).client, "u", member), true);
});

test("an admin needs no walker role, and a non-member is refused without a read", async () => {
  const a = db(false);
  assert.equal(await walkMapOpen(a.client, "u", admin), true);
  const v = db(true);
  assert.equal(await walkMapOpen(v.client, "u", visitor), false);
  assert.deepEqual([a.reads(), v.reads()], [0, 0]);
});

