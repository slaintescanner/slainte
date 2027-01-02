/**
 * The shape of a shopping list: which shops one can be saved for, the aisles it is grouped by and
 * how an amount is written. Browser-safe, so the site, the agent and the tests share one copy.
 */
import type { ShopId } from "@/services/products/shopPage";

/** Every shop Sláinte opens. `host` finds the product pages Sláinte has read on that shop's site. */
export const LIST_SHOPS: Readonly<Record<ShopId, { name: string; host: string }>> = {
  supervalu: { name: "SuperValu", host: "shop.supervalu.ie" },
  tesco: { name: "Tesco", host: "tesco.ie" },
  dunnes: { name: "Dunnes Stores", host: "dunnesstoresgrocery.com" },
  aldi: { name: "Aldi", host: "aldi.ie" },
  boots: { name: "Boots", host: "boots.ie" },
  amazon: { name: "Amazon", host: "amazon.ie" },
};
export type ListShop = ShopId;
export const LIST_SHOP_IDS = Object.keys(LIST_SHOPS) as ListShop[];

export function asListShop(value: string | null | undefined): ListShop | null {
  return LIST_SHOP_IDS.find((id) => id === value) ?? null;
}

/** The aisles, in the order a shopper walks them. */
export const LIST_SECTIONS = [
  { key: "produce", label: "Fruit and veg" },
  { key: "bakery", label: "Bakery" },
  { key: "meat_fish", label: "Meat and fish" },
  { key: "dairy", label: "Dairy and eggs" },
  { key: "chilled", label: "Chilled" },
  { key: "frozen", label: "Frozen" },
  { key: "cupboard", label: "Cupboard" },
  { key: "snacks", label: "Snacks and treats" },
  { key: "drinks", label: "Drinks" },
  { key: "care", label: "Health and beauty" },
  { key: "household", label: "Household" },
  { key: "other", label: "Other" },
] as const;
export type ListSection = (typeof LIST_SECTIONS)[number]["key"];
export const LIST_SECTION_KEYS = LIST_SECTIONS.map((s) => s.key);

export function asSection(value: unknown): ListSection | null {
  return LIST_SECTIONS.find((s) => s.key === value)?.key ?? null;
}

export function sectionLabel(key: string | null | undefined): string | null {
  return LIST_SECTIONS.find((s) => s.key === key)?.label ?? null;
}

/** Where an aisle comes in the walk; an item with no aisle goes last, with Other. */
export function sectionRank(key: string | null | undefined): number {
  const at = LIST_SECTIONS.findIndex((s) => s.key === key);
  return at === -1 ? LIST_SECTIONS.length - 1 : at;
}

/** "2 packs", "500 g", "6": short, one line, or nothing. */
export function cleanAmount(value: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const clean = String(value).replace(/\s+/g, " ").trim().slice(0, 24);
  return clean && clean !== "1" ? clean : null;
}

/** Items in aisle order, keeping the order they were given in within an aisle. */
export function inAisleOrder<T extends { section: string | null }>(items: readonly T[]): T[] {
  return items.map((item, at) => ({ item, at })).sort((a, b) => sectionRank(a.item.section) - sectionRank(b.item.section) || a.at - b.at).map((x) => x.item);
}

/** How a shopping list is put together. Shared by both sets of rules. */
export const LIST_RULES = `- Pick the shop: the one they name, otherwise their usual shop if you remember it, otherwise SuperValu. Lists can be saved for SuperValu, Tesco, Dunnes Stores, Aldi, Boots and Amazon. Use that one shop in every call and never swap shops silently.
- Work out every item needed, as a shopper would write it: things a shop sells, enough for the people and days asked for, each thing once. Leave out salt, pepper and cooking oil unless they ask.
- Call search_shop once per item with a short product query, the words on the pack and no amounts, such as "porridge oats", "chickpeas" or "greek yogurt".
- Call save_shopping_list once with every item. For an item where a search result fits, give its ref. For every other item give ref null and a plain grocery name such as "Cherry tomatoes" or "Wholemeal wraps". Never drop an item because it has no result or no score.
- Give every item its aisle in section and how much to get in amount, such as "6", "500 g" or "2 packs", worked out from what the list is for. Keep amounts out of the name. The app groups the list by aisle, so the order you send does not matter.
- Use replace true for a fresh list, false to add to the current one.`;
