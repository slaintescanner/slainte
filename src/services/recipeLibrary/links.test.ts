import { test } from "node:test";
import assert from "node:assert/strict";

import { backsHighProtein, HIGH_PROTEIN_GRAMS, LINK_COLLECTIONS, linkAbilities, RECIPE_LINKS } from "./links";

test("the collection holds 30 to 50 links, each to its own https page", () => {
  assert.ok(RECIPE_LINKS.length >= 30 && RECIPE_LINKS.length <= 50, String(RECIPE_LINKS.length));
  assert.equal(new Set(RECIPE_LINKS.map((l) => l.url)).size, RECIPE_LINKS.length);
  assert.equal(new Set(RECIPE_LINKS.map((l) => l.id)).size, RECIPE_LINKS.length);
  for (const l of RECIPE_LINKS) assert.match(l.url, /^https:\/\/[a-z.]+\.(ie|com|net)\//, l.url);
});

test("high protein is only claimed with the page's own figure or the publisher's own label", () => {
  for (const l of RECIPE_LINKS) assert.equal(l.themes.includes("highProtein"), backsHighProtein(l), l.title);
  assert.equal(backsHighProtein({ stated: { kcal: 400, protein: HIGH_PROTEIN_GRAMS - 1, carbs: null, fat: null }, labelledHighProtein: false }), false);
  assert.equal(backsHighProtein({ stated: null, labelledHighProtein: false }), false);
});

test("a diet word is only used where the publisher uses it, and vegetarian links carry it", () => {
  for (const l of RECIPE_LINKS) assert.equal(l.themes.includes("vegetarian"), l.diets.includes("vegetarian"), l.title);
});

test("every link is link only, so nothing offers the full recipe, a shopping list or macros", () => {
  for (const l of RECIPE_LINKS) {
    assert.equal(l.rights, "linkOnly", l.title);
    assert.deepEqual(linkAbilities(l), { showFull: false, addToList: false, macros: false });
  }
  assert.deepEqual(linkAbilities({ rights: "approved" }), { showFull: true, addToList: true, macros: true });
});

test("Colman's Kitchen is the two recipes Savour Kilkenny credits to him, with no partnership wording", () => {
  const his = RECIPE_LINKS.filter((l) => l.collection === "colman");
  assert.deepEqual(his.map((l) => l.url), ["https://savourkilkenny.com/recipes/pesto-beef-bean-stir-fry/", "https://savourkilkenny.com/recipes/spiced-mince-tomato-bulgar-bowl/"]);
  for (const l of his) assert.equal(l.creator, "Colman Power");
  // The pages print no figures, so none are shown.
  for (const l of his) assert.equal(l.stated, null);
  const c = LINK_COLLECTIONS.find((x) => x.id === "colman");
  assert.equal(c?.draft, false);
  assert.doesNotMatch(c?.note ?? "", /partner|official|endorse|sponsor/i);
});

test("our own wording has no dashes", () => {
  for (const c of LINK_COLLECTIONS) assert.doesNotMatch(c.title + c.note, /[—–]/);
  for (const l of RECIPE_LINKS) assert.doesNotMatch(l.title + (l.creator ?? "") + (l.serves ?? ""), /[—–]/);
});

test("members see every open collection, and a draft one would reach the owner only", async () => {
  const { linksFor } = await import("./links");
  const member = linksFor(false);
  assert.deepEqual(member.collections.map((c) => c.id), ["colman", "irish"]);
  assert.equal(member.links.length, RECIPE_LINKS.length);
  assert.deepEqual(linksFor(true).collections.map((c) => c.id), member.collections.map((c) => c.id));
  assert.equal(member.collections.some((c) => c.draft), false);
});
