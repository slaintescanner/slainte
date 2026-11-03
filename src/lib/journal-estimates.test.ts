import { test } from "node:test";
import { strict as assert } from "node:assert";
import articles from "./journal-health-halo.json";

test("estimated 176g wrap values scale the declared 100g panel with stated rounding", () => {
  const article = articles.find((item) => item.slug === "/learn/irish-chicken-fillet-roll-nutrition");
  const table = article?.blocks.find((block) => block.t === "table" && block.rows?.[0]?.[2] === "Estimated per 176g wrap");
  assert.ok(table?.rows);
  const precision = [0, 1, 1, 1, 1, 1, 1, 2];
  const declared = [319, 19.3, 3, 23.7, 1.5, 1.5, 11.9, 0.95];
  table.rows.slice(1).forEach((row, index) => {
    assert.equal(Number(row[1]), declared[index]);
    assert.equal(Number(row[2]), Number((Number(row[1]) * 1.76).toFixed(precision[index])));
  });
  assert.equal(table.rows.length, 9);
});

test("provisional protein comparison preserves the photographed panels", () => {
  const article = articles.find((item) => item.slug === "/learn/aldi-vs-lidl-protein-products-ireland");
  const table = article?.blocks.find((block) => block.t === "table" && block.rows?.[0]?.[1] === "kcal / 100g");
  assert.ok(table?.rows);
  assert.deepEqual(table.rows.slice(1).map((row) => row.slice(1).map(Number)), [
    [77, 10.1, 4.2, 1, 0.24],
    [80, 10, 4.9, 1, 0.28],
  ]);
});