// Recognises a product page on one of the Irish storefronts the phone app opens, and the
// retailer's own product number on it. Browser-safe: no database access here.

export type ShopPageKey = {
  shop: "tesco" | "dunnes" | "supervalu" | "aldi" | "boots" | "amazon";
  key: string;
};

export type ShopId = ShopPageKey["shop"];

const HOSTS: Readonly<Record<string, ShopId>> = {
  "tesco.ie": "tesco",
  "dunnesstoresgrocery.com": "dunnes",
  "shop.supervalu.ie": "supervalu",
  "aldi.ie": "aldi",
  "boots.ie": "boots",
  "amazon.ie": "amazon",
};

/** A shop id the phone sent, checked against the shops Sláinte opens. */
export function asShopId(value: string | null | undefined): ShopId | null {
  return Object.values(HOSTS).find((id) => id === value) ?? null;
}

/** The in-app shop a web address belongs to, whatever page of it this is. */
export function shopOfUrl(url: string): ShopId | null {
  const host = /^https?:\/\/([^/?#:]+)/i.exec(url.trim())?.[1]?.toLowerCase().replace(/^www\./, "") ?? "";
  return HOSTS[host] ?? null;
}

/**
 * True for an ordinary public web page that is not one of the shops, as Browse Web opens. Such a
 * page is only ever read on the phone: the server scores what the phone sends and never fetches
 * the address, so nothing here has to be trusted beyond its shape.
 */
export function isOpenWebPage(url: string): boolean {
  let at: URL;
  try {
    at = new URL(url.trim());
  } catch {
    return false;
  }
  if (at.protocol !== "https:" || at.username || at.password || at.port) return false;
  const host = at.hostname.toLowerCase();
  if (!/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]+$/.test(host) || /\.(?:local|localhost|internal|test|invalid)$/.test(host)) return false;
  return shopOfUrl(url) === null;
}

const SEARCH: Readonly<Record<ShopId, string>> = {
  tesco: "https://www.tesco.ie/shop/en-IE/search?query=",
  dunnes: "https://www.dunnesstoresgrocery.com/sm/delivery/rsid/400/results?q=",
  supervalu: "https://shop.supervalu.ie/sm/delivery/rsid/5550/results?q=",
  aldi: "https://www.aldi.ie/results?q=",
  boots: "https://www.boots.ie/sitesearch?searchTerm=",
  amazon: "https://www.amazon.ie/s?k=",
};

/** The shop's own search results for a product, so a shopper can look for it without leaving the shop. */
export function shopSearchUrl(shop: ShopId, query: string): string {
  return SEARCH[shop] + encodeURIComponent(query.replace(/\s+/g, " ").trim().slice(0, 80));
}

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
  if (host === "aldi.ie") {
    // Aldi pads its product number with zeros: .../product/brooklea-apricot-flavour-thick-creamy-yogurt-000000000625295001
    const id = /^\/product\/[^/]*?-0*(\d{6,})\/?$/i.exec(path)?.[1];
    return id ? { shop: "aldi", key: id } : null;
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

/**
 * Owner-reviewed shop pages tied to a catalogue product by hand, keyed `<shop>:<product number>`.
 * Use it only for a page whose label was checked against that product, when the catalogue row
 * cannot carry the link itself (another pack of the same recipe, or a row with no source link).
 */
export const REVIEWED_SHOP_PAGES: Readonly<Record<string, string>> = {
  // Killowen Farm Strawberry Live Cultured Yogurt 135 g pot: same ingredients and per 100 g
  // figures as the 4 x 125 g pack already in the catalogue.
  "dunnes:100694624": "5099111002909",
  // Aldi's "Apricot Flavour Thick & Creamy Yogurt" 150 g pot: Aldi prints no label online, so
  // this is tied by brand, range, flavour and pot size, the same row the name lookup finds.
  "aldi:625295001": "4088600291857",
};

/** The barcode an owner-reviewed shop page was tied to, or null. */
export function reviewedShopPageBarcode(page: ShopPageKey): string | null {
  return REVIEWED_SHOP_PAGES[`${page.shop}:${page.key}`] ?? null;
}
