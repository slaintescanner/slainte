import { useCallback, useSyncExternalStore } from "react";

import { clearShoppingList, listShoppingItems, type ListShoppingItemsOutput, updateShoppingItem } from "./api.gen";

/** One product on a shopping list the agent saved for a shop. */
export type ShoppingItem = ListShoppingItemsOutput["items"][number];

// One copy of the lists, shared by My Shops, the chat and the shop browser.
let items: ShoppingItem[] = [];
let loaded = false;
let pending = false;
let failed = false;
// Writes still on their way to the account; a refresh waits for them, so it never brings back what was just ticked or deleted.
let writes: Promise<unknown> = Promise.resolve();
// Goes up each time the lists are forgotten, so an answer for the last account never lands in the next one's.
let generation = 0;
const listeners = new Set<() => void>();

function write<T>(sent: Promise<T>): Promise<T> {
  writes = Promise.allSettled([writes, sent]);
  return sent;
}

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Reads the lists again. A failure keeps what is already shown. */
export function refreshShoppingList() {
  if (pending) return;
  const started = generation;
  pending = true;
  writes
    .then(() => listShoppingItems())
    .then((r) => {
      if (started !== generation) return;
      items = r.items;
      loaded = true;
      failed = false;
    })
    .catch(() => {
      if (started === generation) failed = true;
    })
    .finally(() => {
      if (started !== generation) return;
      pending = false;
      emit();
    });
}

/** Drops this phone's copy of the lists when the account changes or signs out. The lists stay saved in the account. */
export function forgetShoppingList() {
  generation++;
  items = [];
  loaded = false;
  pending = false;
  failed = false;
  writes = Promise.resolve();
  emit();
}

/** Marks one product at once, then tells the account. The next refresh puts right a write that failed. */
export function markShoppingItem(id: string, status: "pending" | "added" | "failed") {
  items = items.map((i) => (i.id === id ? { ...i, status } : i));
  emit();
  write(updateShoppingItem({ id, status })).catch(() => refreshShoppingList());
}

export function emptyShoppingList(shop: string) {
  items = items.filter((i) => i.shop !== shop);
  emit();
  write(clearShoppingList({ shop })).catch(() => refreshShoppingList());
}

/** How many products still wait to be added in a shop. */
export function waitingIn(list: ShoppingItem[], shop: string): number {
  return list.filter((i) => i.shop === shop && i.status === "pending").length;
}

export function useShoppingList() {
  const list = useSyncExternalStore(subscribe, () => items, () => items);
  const ready = useSyncExternalStore(subscribe, () => loaded, () => loaded);
  const broken = useSyncExternalStore(subscribe, () => failed, () => failed);
  const refresh = useCallback(() => refreshShoppingList(), []);
  return { items: list, loaded: ready, failed: broken, refresh };
}
