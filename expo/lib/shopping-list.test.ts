import { expect, mock, test } from "bun:test";

type Row = { id: string; shop: string; status: string };
let answer: () => Promise<{ items: Row[] }> = async () => ({ items: [] });

// The store is tried against a stand-in account, so no phone module or network is needed.
void mock.module("./api.gen", () => ({
  listShoppingItems: () => answer(),
  updateShoppingItem: async () => ({}),
  clearShoppingList: async () => ({}),
}));
void mock.module("react", () => ({ useCallback: (f: unknown) => f, useSyncExternalStore: (_s: unknown, get: () => unknown) => get() }));

const { forgetShoppingList, refreshShoppingList, useShoppingList } = await import("./shopping-list");
const settle = () => new Promise((done) => setTimeout(done, 0));

test("signing out drops this phone's copy of the lists", async () => {
  answer = async () => ({ items: [{ id: "1", shop: "aldi", status: "pending" }] });
  refreshShoppingList();
  await settle();
  expect(useShoppingList().items.length).toBe(1);
  expect(useShoppingList().loaded).toBe(true);

  forgetShoppingList();
  expect(useShoppingList().items).toEqual([]);
  expect(useShoppingList().loaded).toBe(false);
});

test("a list still on its way for the last account never lands in the next one", async () => {
  forgetShoppingList();
  let release: (v: { items: Row[] }) => void = () => {};
  answer = () => new Promise((done) => (release = done));
  refreshShoppingList();
  await settle();

  // The account changes while the first read is still out.
  forgetShoppingList();
  answer = async () => ({ items: [{ id: "mine", shop: "tesco", status: "pending" }] });
  refreshShoppingList();
  await settle();
  release({ items: [{ id: "theirs", shop: "aldi", status: "pending" }] });
  await settle();

  expect(useShoppingList().items.map((i) => i.id)).toEqual(["mine"]);
});
