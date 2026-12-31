import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

import {
  DELETED_WITH_ACCOUNT,
  DELETION_NOTE_MAX,
  DELETION_PATH,
  DELETION_TOPIC,
  deletionRequest,
} from "./account-deletion";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

test("a request with only an email is a complete contact message under the deletion topic", () => {
  const r = deletionRequest("  me@example.com ", "");
  assert.equal(r.topic, "Account deletion request");
  assert.equal(r.email, "me@example.com");
  assert.ok(r.message.length >= 10 && r.message.length <= 2000);
  assert.ok(r.message.includes("me@example.com"));
  assert.equal(r.productName, "");
  assert.equal(r.brand, "");
});

test("the optional note is carried, trimmed and capped", () => {
  assert.ok(
    deletionRequest("me@example.com", "  signed up with Apple ").message.endsWith(
      "Note: signed up with Apple",
    ),
  );
  const long = deletionRequest("me@example.com", "x".repeat(5000));
  assert.ok(long.message.length <= 2000);
  assert.ok(long.message.includes("x".repeat(DELETION_NOTE_MAX)));
  assert.ok(!long.message.includes("x".repeat(DELETION_NOTE_MAX + 1)));
});

test("the request only sends a message: it never calls anything that deletes an account", () => {
  const form = read("src/components/nura/delete-account-form.tsx");
  assert.ok(form.includes("submitContact"));
  assert.doesNotMatch(form, /deleteUser|deleteMyAccount|supabase/);
  assert.doesNotMatch(read("src/utils/contact.functions.ts"), /deleteUser|\.delete\(/);
});

test("the contact form offers the same deletion topic", () => {
  assert.ok(read("src/components/nura/contact-form.tsx").includes("DELETION_TOPIC"));
  assert.ok(DELETION_TOPIC.length <= 60);
});

test("everything the page says is deleted is deleted by the app's delete account action", () => {
  const code = read("src/routes/api/public/app.me.ts");
  for (const table of DELETED_WITH_ACCOUNT.flatMap((d) => d.tables))
    assert.ok(code.includes(`from("${table}").delete()`), table);
  assert.ok(code.includes("auth.admin.deleteUser"));
});

test("the page exists and the privacy policy, footer and sitemap point at it", () => {
  assert.ok(existsSync(new URL(`../routes${DELETION_PATH}.tsx`, import.meta.url)));
  assert.ok(read("src/routes/privacy.tsx").includes(`to="${DELETION_PATH}"`));
  assert.ok(read("src/components/nura/footer.tsx").includes(DELETION_PATH));
  assert.ok(read("src/routes/sitemap[.]xml.tsx").includes(`"${DELETION_PATH}"`));
});
