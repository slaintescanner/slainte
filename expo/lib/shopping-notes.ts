type Item = { id: string; shop: string; status: string; section?: string | null };

export type NoteAisle<T extends Item> = { /** Null when the whole list has no aisles. */ title: string | null; items: T[]; left: number };

/**
 * One list under its aisles. Items arrive in aisle order, so the aisles keep the order a shopper
 * walks them; an aisle that is all ticked off sinks below the ones still to do.
 */
export function noteAisles<T extends Item>(items: readonly T[]): NoteAisle<T>[] {
  const plain = items.every((i) => !i.section);
  const titles = [...new Set(items.map((i) => i.section ?? null))];
  const aisles = titles.map((title) => {
    const mine = items.filter((i) => (i.section ?? null) === title);
    const todo = mine.filter((i) => i.status !== "added");
    return { title: plain ? null : (title ?? "Other"), items: [...todo, ...mine.filter((i) => i.status === "added")], left: todo.length };
  });
  return [...aisles.filter((a) => a.left > 0), ...aisles.filter((a) => a.left === 0)];
}

export type ShopNote<T extends Item> = { shop: string; name: string; /** Whether Sláinte can open this shop. */ opens: boolean; items: T[]; left: number };

/** The saved lists as one note per shop, in the order My Shops shows them, each in the order it was sent. */
/** `shops` are the ones Sláinte opens, passed in so this rule carries no logos. */
export function shopNotes<T extends Item>(items: readonly T[], shops: readonly { id: string; name: string }[]): ShopNote<T>[] {
  const order = shops.map((s) => s.id);
  const ids = [...new Set(items.map((i) => i.shop))].sort((a, b) => rank(order, a) - rank(order, b) || a.localeCompare(b));
  return ids.map((shop) => {
    const mine = items.filter((i) => i.shop === shop);
    const known = shops.find((s) => s.id === shop);
    return {
      shop,
      name: known?.name ?? shop.charAt(0).toUpperCase() + shop.slice(1),
      opens: Boolean(known),
      items: mine,
      left: mine.filter((i) => i.status !== "added").length,
    };
  });
}

function rank(order: string[], shop: string): number {
  const at = order.indexOf(shop);
  return at === -1 ? order.length : at;
}

/** "3 of 8 left", "All 8 ticked off". */
export function noteCount(left: number, total: number): string {
  if (left === 0) return total === 1 ? "Ticked off" : `All ${total} ticked off`;
  if (left === total) return total === 1 ? "1 item" : `${total} items`;
  return `${left} of ${total} left`;
}

/** The first few things on a list, as one line: "Eggs, Cucumber, Baked Beans and 19 more". */
export function notePreview(names: readonly string[], show = 3): string {
  // "Eggs, 6" reads as "Eggs" here: the amount is on the list itself.
  const first = names.slice(0, show).map((n) => n.split(",")[0]?.trim() || n).join(", ");
  return names.length > show ? `${first} and ${names.length - show} more` : first;
}
