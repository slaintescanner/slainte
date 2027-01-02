import { test } from "node:test";
import assert from "node:assert/strict";
import { isOwnReturnUrl } from "./return-url";

test("a buyer returns only to Sláinte's own addresses", () => {
  assert.equal(isOwnReturnUrl("https://tryslainte.ie/premium/return?session_id={CHECKOUT_SESSION_ID}"), true);
  assert.equal(isOwnReturnUrl("https://www.tryslainte.com/premium/return"), true);
  assert.equal(isOwnReturnUrl("https://slainte.lovable.app/premium/return"), true);
  assert.equal(isOwnReturnUrl("https://id-preview--9730cdf0-a79d-468f-b036-4e28fd4b99a6.lovable.app/premium/return"), true);
});

test("another site on the same hosting domain is refused", () => {
  assert.equal(isOwnReturnUrl("https://someone-else.lovable.app/steal"), false);
  assert.equal(isOwnReturnUrl("https://id-preview--00000000-0000-0000-0000-000000000000.lovable.app/x"), false);
  assert.equal(isOwnReturnUrl("https://tryslainte.ie.evil.example/x"), false);
  assert.equal(isOwnReturnUrl("http://tryslainte.ie/premium/return"), false);
  assert.equal(isOwnReturnUrl("not a url"), false);
});
