import { test } from "node:test";
import assert from "node:assert/strict";
import { oauthReturnPath } from "./oauth-return-path";

test("preserves a complete same-origin consent return path", () => {
  assert.equal(
    oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc%20123#details"),
    "/.lovable/oauth/consent?authorization_id=abc%20123#details",
  );
});

test("rejects external, network-path and malformed return targets", () => {
  for (const value of [
    "https://outside.invalid/callback",
    "//outside.invalid/callback",
    "/\\outside.invalid/callback",
    "/consent?authorization_id=abc\u0000",
    "not-a-path",
    undefined,
  ]) {
    assert.equal(oauthReturnPath(value), "/");
  }
});
