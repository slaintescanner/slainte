import { expect, test } from "bun:test";

import { accountGate } from "./account-gate";

test("a reply asked for before the account changed is not used", () => {
  const gate = accountGate();
  const asked = gate.ticket();
  expect(gate.live(asked)).toBe(true);
  gate.reset();
  expect(gate.live(asked)).toBe(false);
  expect(gate.live(gate.ticket())).toBe(true);
});

test("requests in the same account stay live together", () => {
  const gate = accountGate();
  const load = gate.ticket();
  const send = gate.ticket();
  expect(gate.live(load) && gate.live(send)).toBe(true);
});
