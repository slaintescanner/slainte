import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";

test("all daily articles have consecutive publication dates from the original first day", () => {
  const source = readFileSync(new URL("./journal.ts", import.meta.url), "utf8");
  const slugs = [
    "food-scanner-apps-ireland", "ultra-processed-foods-ireland", "e-numbers-ireland",
    "artificial-sweeteners", "protein-bars", "ingredients-list-ireland", "emulsifiers",
    "high-protein", "preservatives", "common-food-additives-ireland", "aspartame-e951",
    "sucralose-e955", "acesulfame-k-e950", "msg-e621", "sodium-nitrite-e250",
    "maltodextrin", "are-seed-oils-bad-for-you", "protein-yoghurt",
    "how-to-choose-breakfast-cereal", "granola-vs-muesli", "how-much-sugar-is-too-much",
    "honey-vs-sugar-vs-maple-syrup", "how-much-protein-per-day",
  ];
  const dates = slugs.map((slug) => {
    const entry = source.split(`"/learn/${slug}":`)[1];
    assert.ok(entry, `Missing daily article: ${slug}`);
    return entry.match(/published"?:\s*"([0-9-]+)"/)?.[1];
  });
  const days = JSON.parse(readFileSync(new URL("./journal-days.json", import.meta.url), "utf8")) as { published: string }[];
  const next = JSON.parse(readFileSync(new URL("./journal-next.json", import.meta.url), "utf8")) as { published: string }[];
  const halo = JSON.parse(readFileSync(new URL("./journal-health-halo.json", import.meta.url), "utf8")) as { published: string }[];
  dates.push(...days.map((day) => day.published), ...next.map((day) => day.published));
  assert.equal(dates.length + halo.length, 44);
  dates.forEach((date, index) => {
    const expected = new Date(Date.UTC(2026, 8, 21 + index)).toISOString().slice(0, 10);
    assert.equal(date, expected, `Daily article ${index + 1}`);
  });
  halo.forEach((article, index) => {
    assert.equal(article.published, new Date(Date.UTC(2026, 10, 4 + index)).toISOString().slice(0, 10));
  });
});