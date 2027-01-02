import { expect, test } from "bun:test";

import { type Filters, filterCount, type LibraryRecipe, matches, NO_FILTERS, pick, presetFilters, RAILS, recipeEntries, recipeOfDay, toKeep } from "./recipe-filter";

const lib = (id: string, over: Partial<LibraryRecipe> = {}): LibraryRecipe => ({
  id, title: `Recipe ${id}`, description: "Plain", minutes: 20, servings: 2,
  ingredients: [{ name: "leeks", quantity: 2, unit: "" }], steps: ["Cook."],
  perServing: { kcal: 400, protein: 20, carbs: 30, fat: 10 },
  meals: ["dinner"], diets: ["vegetarian", "porkFree"], contains: [], check: [], notes: [], irish: false, added: "2027-01-02", photo: null,
  source: { name: "Sláinte recipes", url: `https://tryslainte.ie/#recipe-${id}` }, ...over,
});
type Kept = Parameters<typeof recipeEntries>[1][number];
const agent = (id: string, over: Partial<Kept> = {}): Kept => ({
  id, title: `Agent ${id}`, minutes: 20, servings: 2, ingredients: [{ name: "chicken", quantity: 1, unit: "" }], steps: ["Cook."],
  perServing: { kcal: 400, protein: 35, carbs: 30, fat: 10 }, source: null, savedAt: "2027-01-01T10:00:00Z", ...over,
});
const ids = (library: LibraryRecipe[], f: Partial<Filters>, book: Kept[] = []) => pick(recipeEntries(library, book), { ...NO_FILTERS, ...f }).map((r) => r.id);

test("search looks in the title, ingredients and description, needs every word, and ignores fadas", () => {
  const all = [lib("a", { title: "Súp glasraí" }), lib("b", { description: "With smoked haddock" }), lib("c", { ingredients: [{ name: "pearl barley", quantity: 1, unit: "g" }] })];
  expect(ids(all, { text: "sup" })).toEqual(["a"]);
  expect(ids(all, { text: "Haddock" })).toEqual(["b"]);
  expect(ids(all, { text: "barley pearl" })).toEqual(["c"]);
  expect(ids(all, { text: "barley haddock" })).toEqual([]);
});

test("filters combine: a recipe has to pass all of them", () => {
  const all = [
    lib("quick-vegan", { minutes: 15, diets: ["vegan", "vegetarian"] }),
    lib("slow-vegan", { minutes: 90, diets: ["vegan", "vegetarian"] }),
    lib("quick-lunch", { minutes: 15, meals: ["lunch"] }),
  ];
  expect(ids(all, { diets: ["vegan"], maxMinutes: 30 })).toEqual(["quick-vegan"]);
  expect(ids(all, { maxMinutes: 30, meals: ["lunch", "dinner"] })).toEqual(["quick-vegan", "quick-lunch"]);
  expect(ids(all, { diets: ["vegan"], meals: ["lunch"] })).toEqual([]);
});

test("avoiding an allergen leaves out recipes that contain it and recipes whose packs may", () => {
  const all = [lib("none"), lib("milk", { contains: ["milk"] }), lib("maybe", { check: ["milk"] })];
  expect(ids(all, { avoid: ["milk"] })).toEqual(["none"]);
});

test("gluten covers all four cereals, wheat only wheat", () => {
  const all = [lib("none"), lib("barley", { contains: ["barley"] }), lib("wheat", { contains: ["wheat"] })];
  expect(ids(all, { avoid: ["gluten"] })).toEqual(["none"]);
  expect(ids(all, { avoid: ["wheat"] })).toEqual(["none", "barley"]);
});

test("a kept Agent recipe shows, but never passes a diet, meal or allergen filter nobody has checked it for", () => {
  const book = [agent("x")];
  expect(ids([], {}, book)).toEqual(["x"]);
  expect(ids([], { saved: true, minProtein: 30, maxMinutes: 30 }, book)).toEqual(["x"]);
  for (const f of [{ diets: ["vegetarian"] }, { meals: ["dinner"] }, { avoid: ["lupin"] }, { irish: true }]) expect(ids([], f, book)).toEqual([]);
});

test("a recipe with no energy figure passes no figure filter and sorts last", () => {
  const book = [agent("unknown", { perServing: { kcal: 0, protein: 0, carbs: 0, fat: 0 } }), agent("known")];
  expect(ids([], { kcal: ["0", "300", "500", "700"] }, book)).toEqual(["known"]);
  expect(ids([], { sort: "kcal" }, book)).toEqual(["known", "unknown"]);
  expect(ids([], { sort: "protein" }, book)).toEqual(["known", "unknown"]);
});

test("calorie ranges meet without a gap or an overlap, and time and protein include their own limit", () => {
  const at = (kcal: number) => [lib("a", { perServing: { kcal, protein: 30, carbs: 1, fat: 1 }, minutes: 30 })];
  expect(ids(at(299), { kcal: ["0"] })).toEqual(["a"]);
  expect(ids(at(300), { kcal: ["0"] })).toEqual([]);
  expect(ids(at(300), { kcal: ["300"] })).toEqual(["a"]);
  expect(ids(at(300), { maxMinutes: 30, minProtein: 30 })).toEqual(["a"]);
});

test("a kept library recipe stays one recipe, marked as kept", () => {
  const r = lib("a");
  const all = recipeEntries([r, lib("b")], [agent("copy", { title: r.title, source: r.source })]);
  expect(all.map((x) => [x.id, x.keptId])).toEqual([["a", "copy"], ["b", null]]);
});

test("keeping a library recipe never replaces a different recipe with the same name", () => {
  const entry = recipeEntries([lib("a", { title: "Apple crumble" })], [])[0];
  if (!entry) throw new Error("no entry");
  expect(toKeep(entry, [agent("mine", { title: "apple  Crumble" })]).title).toBe("Apple crumble (Sláinte)");
  expect(toKeep(entry, [agent("mine", { title: "Apple crumble", source: entry.source })]).title).toBe("Apple crumble");
  expect(toKeep(entry, []).title).toBe("Apple crumble");
});

test("the recipe of the day holds all day, changes the next, and is never one of the person's own", () => {
  const all = recipeEntries([lib("a"), lib("b")], [agent("x")]);
  const day = (d: number, h: number) => recipeOfDay(all, new Date(2027, 0, d, h))?.id;
  expect(day(2, 0)).toBe(day(2, 23));
  expect(day(2, 12)).not.toBe(day(3, 12));
  expect(recipeOfDay(recipeEntries([], [agent("x")]), new Date())).toBeNull();
});

test("a preset gives its own filters, and an unknown one gives none", () => {
  expect(filterCount(presetFilters("vegan"))).toBe(1);
  expect(presetFilters("lunch").meals).toEqual(["lunch"]);
  expect(presetFilters("nonsense")).toEqual(NO_FILTERS);
  for (const rail of RAILS) expect(filterCount(presetFilters(rail.id))).toBe(1);
  expect(matches(recipeEntries([lib("a")], [])[0]!, NO_FILTERS)).toBe(true);
});
