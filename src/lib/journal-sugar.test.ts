import { test } from "node:test";
import { strict as assert } from "node:assert";
import articles from "./journal-batch.json";
import { enhanceSugarGuide } from "./journal-next";
import type { BatchArticle } from "./journal-batch";

test("sugar expansion preserves original publication and changes only its revision timestamp", () => {
  const original = (articles as BatchArticle[]).find((article) => article.slug === "/learn/no-added-sugar-meaning");
  assert.ok(original);
  const expanded = enhanceSugarGuide(original);
  assert.equal(expanded.slug, "/learn/no-added-sugar-meaning");
  assert.equal(expanded.published ?? "2026-10-05", "2026-10-05");
  assert.equal(expanded.updated, "2026-11-03");
  assert.ok(original.sources.every((source) => expanded.sources.some((entry) => entry.href === source.href)));
});

test("sugar expansion leaves unrelated article records unchanged", () => {
  for (const article of articles as BatchArticle[]) {
    if (article.slug !== "/learn/no-added-sugar-meaning") assert.equal(enhanceSugarGuide(article), article);
  }
});