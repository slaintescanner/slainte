import { shopPageKey } from "./shopPage";

/** Only fixed retailer origins and recognised product paths can be fetched. */
export function shopIdentityUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !shopPageKey(url.href)) return null;
    const hosts = new Set(["www.tesco.ie", "tesco.ie", "www.dunnesstoresgrocery.com", "dunnesstoresgrocery.com", "shop.supervalu.ie", "www.aldi.ie", "aldi.ie", "www.boots.ie", "boots.ie", "www.amazon.ie", "amazon.ie"]);
    if (!hosts.has(url.hostname)) return null;
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

const clean = (text: string) => text.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** Product structured data first, otherwise a single unambiguous page heading. */
export function shopIdentityName(html: string): string | null {
  const names = new Set<string>();
  const visit = (value: unknown): void => {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) { for (const item of value) visit(item); return; }
    const obj = value as Record<string, unknown>;
    const type = obj["@type"];
    if ((type === "Product" || (Array.isArray(type) && type.includes("Product"))) && typeof obj["name"] === "string") names.add(clean(obj["name"]));
    if (obj["@graph"]) visit(obj["@graph"]);
  };
  for (const match of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { visit(JSON.parse(match[1] ?? "")); } catch { /* Damaged metadata is not evidence. */ }
  }
  if (names.size === 0) for (const match of html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)) names.add(clean(match[1] ?? ""));
  const name = names.size === 1 ? [...names][0] : null;
  return name && name.length >= 2 && name.length <= 400 ? name : null;
}