import { shopIdentityName, shopIdentityUrl } from "./shopPageIdentity";

/** Never follow redirects, fetch arbitrary origins, or trust a phone-supplied page name. */
export async function confirmedShopPageName(raw: string): Promise<string | null> {
  const url = shopIdentityUrl(raw);
  if (!url) return null;
  try {
    const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(8000), headers: { Accept: "text/html" } });
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html") || !response.body) return null;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let html = "";
    let bytes = 0;
    try {
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        bytes += part.value.byteLength;
        if (bytes > 2_000_000) return null;
        html += decoder.decode(part.value, { stream: true });
      }
      html += decoder.decode();
      return shopIdentityName(html);
    } finally { await reader.cancel(); }
  } catch { return null; }
}