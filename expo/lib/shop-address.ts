/** The short address shown in the shop browser's top bar: the site name without "https://" or "www.". */
export function siteLabel(url: string): string {
  const host = /^[a-z][a-z0-9+.-]*:\/\/([^/?#:]+)/i.exec(url.trim())?.[1];
  if (!host) return "";
  return host.toLowerCase().replace(/^www\./, "");
}
