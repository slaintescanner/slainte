// Recognises a product page on one of the Irish storefronts the phone app opens, and the
// retailer's own product number on it. Browser-safe: no database access here.

export type ShopPageKey = { shop: "tesco" | "dunnes" | "supervalu" | "boots" | "amazon"; key: string };

const TRAILING_ID = /\/product\/[^/?#]*?-(\d{6,})(?:[/?#]|$)/i;

/** The shop and product number of a retailer product page, or null when the page is not one. */
export function shopPageKey(url: string): ShopPageKey | null {
  const m = /^https?:\/\/([^/?#:]+)([^?#]*)/i.exec(url.trim());
  if (!m) return null;
  const host = (m[1] ?? "").toLowerCase().replace(/^www\./, "");
  const path = m[2] ?? "";
  if (host === "tesco.ie") {
    const id = /\/products\/(\d{6,})(?:\/|$)/.exec(path)?.[1];
    return id ? { shop: "tesco", key: id } : null;
  }
  if (host === "dunnesstoresgrocery.com" || host === "shop.supervalu.ie") {
    const id = TRAILING_ID.exec(path)?.[1];
    return id ? { shop: host === "shop.supervalu.ie" ? "supervalu" : "dunnes", key: id } : null;
  }
  if (host === "boots.ie") {
    const id = /-(\d{6,})\/?$/.exec(path)?.[1];
    return id ? { shop: "boots", key: id } : null;
  }
  if (host === "amazon.ie") {
    const id = /\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/.exec(path)?.[1];
    return id ? { shop: "amazon", key: id } : null;
  }
  return null;
}

/** True when two addresses are the same product page in the same shop. */
export function sameShopPage(a: ShopPageKey, url: string | null | undefined): boolean {
  const b = url ? shopPageKey(url) : null;
  return !!b && a.shop === b.shop && a.key === b.key;
}
