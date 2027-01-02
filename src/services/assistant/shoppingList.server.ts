/** One person's shopping list, kept per shop. `db` acts as that person, so they only ever reach their own rows. */
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { bandFor } from "@/services/score/thresholds";

import { inAisleOrder, sectionLabel } from "./listShape";
import { isPlainPick, type ListShop, type ShopPick } from "./shopCatalogue.server";

type Db = SupabaseClient<Database>;
const COLUMNS = "id, shop, name, brand, score, image_url, url, status, section, amount";
export const LIST_LIMIT = 40;

type Row = { id: string; shop: string; name: string; brand: string | null; score: number | null; image_url: string | null; url: string; status: string; section: string | null; amount: string | null };

/** A pick with its place on the list: the aisle it is in and how much to get. */
export type ListPick = ShopPick & { section?: string | null; amount?: string | null };

export type ShoppingListItem = {
  id: string;
  shop: string;
  name: string;
  brand: string | null;
  score: number | null;
  band: "Excellent" | "Good" | "Poor" | "Bad" | null;
  imageUrl: string | null;
  url: string;
  status: "pending" | "added" | "failed";
  /** The aisle, as the list shows it, such as "Fruit and veg". Null on items saved before lists had aisles. */
  section: string | null;
  /** How much to get, such as "500 g". */
  amount: string | null;
};

function toItem(row: Row): ShoppingListItem {
  const band = row.score === null ? null : bandFor(row.score).band;
  return {
    id: row.id,
    shop: row.shop,
    name: row.name,
    brand: row.brand,
    score: row.score,
    band: band === "Excellent" || band === "Good" || band === "Poor" || band === "Bad" ? band : null,
    imageUrl: row.image_url,
    url: row.url,
    status: row.status === "added" ? "added" : row.status === "failed" ? "failed" : "pending",
    section: sectionLabel(row.section),
    amount: row.amount,
  };
}

export async function listShoppingItems(db: Db) {
  const { data, error } = await db.from("shopping_list_items").select(COLUMNS).order("created_at").order("id").limit(200);
  if (error) throw error;
  // In the order a shopper walks the aisles, so every screen can group the list as it comes.
  return inAisleOrder(data ?? []).map(toItem);
}

/** Puts the picks on the shop's list as still to add. Returns how many products now wait there. */
export async function saveShoppingPicks(db: Db, userId: string, shop: ListShop, picks: ListPick[], replace: boolean): Promise<number> {
  // Two searches can return the same product, and one save cannot write the same page twice.
  const seen = new Set<string>();
  picks = picks.filter((p) => (seen.has(p.url) ? false : (seen.add(p.url), true)));
  if (replace) {
    const { error } = await db.from("shopping_list_items").delete().eq("user_id", userId).eq("shop", shop);
    if (error) throw error;
  }
  if (picks.length > 0) {
    const { error } = await db.from("shopping_list_items").upsert(
      picks.slice(0, LIST_LIMIT).map((p) => ({
        user_id: userId,
        shop,
        name: p.name.slice(0, 200),
        brand: p.brand,
        score: p.score,
        image_url: p.imageUrl,
        url: p.url,
        status: "pending",
        section: p.section ?? null,
        amount: p.amount ?? null,
      })),
      { onConflict: "user_id,shop,url" },
    );
    if (error) throw error;
  }
  const { count, error } = await db
    .from("shopping_list_items")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("shop", shop)
    .eq("status", "pending");
  if (error) throw error;
  return count ?? 0;
}

export async function setShoppingItemStatus(db: Db, id: string, status: "pending" | "added" | "failed") {
  const { data, error } = await db.from("shopping_list_items").update({ status }).eq("id", id).select(COLUMNS).maybeSingle();
  if (error) throw error;
  return data ? toItem(data) : null;
}

export async function removeShoppingItem(db: Db, id: string) {
  const { error } = await db.from("shopping_list_items").delete().eq("id", id);
  if (error) throw error;
}

export async function clearShoppingList(db: Db, userId: string, shop: string) {
  const { error } = await db.from("shopping_list_items").delete().eq("user_id", userId).eq("shop", shop);
  if (error) throw error;
}

/** What is kept of a deleted person's lists: shop products and the month. Names they or the agent typed are left out, since they could say something personal. */
export function detachedProducts(rows: { shop: string; name: string; brand: string | null; score: number | null; url: string; created_at: string }[]) {
  return rows
    .filter((r) => !isPlainPick(r.url))
    .map((r) => ({ shop: r.shop, name: r.name, brand: r.brand, score: r.score, url: r.url, month: `${r.created_at.slice(0, 7)}-01` }));
}

/** Account deletion: copies the list products to a table that holds no person, then removes the lists. `admin` has full access. */
export async function detachShoppingLists(admin: Db, userId: string) {
  const { data, error } = await admin.from("shopping_list_items").select("id, shop, name, brand, score, url, created_at").eq("user_id", userId).limit(1000);
  if (error) throw error;
  // Sorted by address, so the order they were added in is not kept either.
  const kept = detachedProducts(data).sort((a, b) => a.url.localeCompare(b.url));
  if (kept.length > 0) {
    const saved = await admin.from("shopping_list_products").insert(kept);
    if (saved.error) throw saved.error;
  }
  const gone = await admin.from("shopping_list_items").delete().eq("user_id", userId);
  if (gone.error) throw gone.error;
}
