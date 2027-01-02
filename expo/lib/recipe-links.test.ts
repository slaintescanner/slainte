import { expect, test } from "bun:test";

import { byStatedProtein, canOpenLink, linkCredit, linkFacts, linkLabel, linkSite, linksIn, pickLinks, type RecipeLink, themeOf } from "./recipe-links";

const base: RecipeLink = { id: "a", title: "Stew", creator: null, publisher: "Bord Bia", url: "https://www.bordbia.ie/recipes/stew/", collection: "irish", themes: ["everyday"], serves: "Serves 4", minutes: 75, stated: null, diets: [], rights: "linkOnly", showFull: false, addToList: false, macros: false, checked: "2027-01-02" };
const link = (over: Partial<RecipeLink>): RecipeLink => ({ ...base, ...over });

test("a card states only what the page states", () => {
  expect(linkFacts(base)).toEqual(["1 h 15 min"]);
  expect(linkFacts(link({ minutes: null }))).toEqual([]);
  expect(linkFacts(link({ minutes: 30, stated: { kcal: 408, protein: null, carbs: null, fat: 18 } }))).toEqual(["30 min", "408 kcal"]);
  expect(linkFacts(link({ minutes: 60, stated: { kcal: 552, protein: 52, carbs: 64, fat: 12 } }))).toEqual(["1 h", "552 kcal", "52 g protein"]);
});

test("the cook is credited with the publisher, and a body is credited alone", () => {
  expect(linkCredit(link({ creator: "Colman Power", publisher: "Savour Kilkenny" }))).toBe("By Colman Power, on Savour Kilkenny");
  expect(linkCredit(base)).toBe("By Bord Bia");
});

test("only the curated sites open, over https", () => {
  expect(linkSite("https://www.safefood.net/recipes/dinner/hot-pot")).toBe("safefood.net");
  expect(canOpenLink("https://savourkilkenny.com/recipes/pesto-beef-bean-stir-fry/")).toBe(true);
  expect(canOpenLink("http://savourkilkenny.com/recipes/x/")).toBe(false);
  expect(canOpenLink("https://savourkilkenny.com.evil.example/recipes/x/")).toBe(false);
  expect(canOpenLink("javascript:alert(1)")).toBe(false);
});

test("a theme narrows the list and its count, and an unknown one is ignored", () => {
  const all = [base, link({ id: "b", themes: ["highProtein", "everyday"] }), link({ id: "c", collection: "colman", themes: ["breakfast"] })];
  expect(pickLinks(all, null).length).toBe(3);
  expect(pickLinks(all, "highProtein").map((l) => l.id)).toEqual(["b"]);
  expect(pickLinks(all, "keto")).toEqual([]);
  expect(linksIn(all, "colman").map((l) => l.id)).toEqual(["c"]);
  expect(themeOf("budget")).toBe("budget");
  expect(themeOf("keto")).toBeNull();
  expect(themeOf(undefined)).toBeNull();
});

test("links that state their protein lead, and the rest keep their order", () => {
  const all = [link({ id: "none" }), link({ id: "p40", stated: { kcal: null, protein: 40, carbs: null, fat: null } }), link({ id: "none2" }), link({ id: "p52", stated: { kcal: 1, protein: 52, carbs: 1, fat: 1 } })];
  expect(byStatedProtein(all).map((l) => l.id)).toEqual(["p52", "p40", "none", "none2"]);
});

test("the spoken label says the facts are the page's and where it opens", () => {
  expect(linkLabel(link({ minutes: 30, stated: { kcal: 408, protein: null, carbs: null, fat: 18 } }))).toBe("Stew. By Bord Bia. 30 min, 408 kcal, as the page states. Opens bordbia.ie");
  expect(linkLabel(link({ minutes: null }))).toBe("Stew. By Bord Bia. Opens bordbia.ie");
});
