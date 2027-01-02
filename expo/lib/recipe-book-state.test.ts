import { expect, test } from "bun:test";

import { createRecipeBookStore } from "./recipe-book-state";

type Recipe = { id: string; title: string };
const a = { id: "a", title: "A's dinner" };
const b = { id: "b", title: "B's dinner" };
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function store(overrides: Partial<{ list: () => Promise<Recipe[]>; save: (r: Recipe) => Promise<Recipe>; remove: (id: string) => Promise<unknown> }> = {}) {
  return createRecipeBookStore<Recipe, Recipe>({ list: async () => [a], save: async (r) => r, remove: async () => undefined, ...overrides });
}

test("sign-out clears the book and its loaded and failed states, notifying readers", async () => {
  let fail = false;
  const book = store({ list: async () => { if (fail) throw new Error("offline"); return [a]; } });
  await book.refresh();
  fail = true;
  await book.refresh();
  expect(book.getRecipes()).toEqual([a]);
  expect(book.hasFailed()).toBe(true);
  let notified = false;
  book.subscribe(() => { notified = true; });
  book.clear();
  expect(book.getRecipes()).toEqual([]);
  expect(book.isLoaded()).toBe(false);
  expect(book.hasFailed()).toBe(false);
  expect(notified).toBe(true);
});

test("an old account's slow read cannot overwrite the next account or block its read", async () => {
  const old = deferred<Recipe[]>();
  let reads = 0;
  const book = store({ list: () => ++reads === 1 ? old.promise : Promise.resolve([b]) });
  const first = book.refresh();
  book.clear();
  await book.refresh();
  old.resolve([a]);
  await first;
  expect(book.getRecipes()).toEqual([b]);
  expect(book.isLoaded()).toBe(true);
});

test("an old failed read cannot mark the next account's book as failed", async () => {
  const old = deferred<Recipe[]>();
  const book = store({ list: () => old.promise });
  const read = book.refresh();
  book.clear();
  old.reject(new Error("offline"));
  await read;
  expect(book.getRecipes()).toEqual([]);
  expect(book.hasFailed()).toBe(false);
});

test("a save finishing after sign-out cannot put the old recipe into the next book", async () => {
  const old = deferred<Recipe>();
  const book = store({ save: () => old.promise, list: async () => [b] });
  const save = book.keep(a);
  book.clear();
  await book.refresh();
  old.resolve(a);
  await save;
  expect(book.getRecipes()).toEqual([b]);
});

test("a failed removal from the old account does not refresh the next account", async () => {
  const old = deferred<unknown>();
  let reads = 0;
  const book = store({ remove: () => old.promise, list: async () => { reads++; return [a]; } });
  await book.refresh();
  book.drop(a.id);
  book.clear();
  old.reject(new Error("offline"));
  await old.promise.catch(() => {});
  expect(reads).toBe(1);
  expect(book.getRecipes()).toEqual([]);
});