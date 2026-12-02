const SITE_ORIGIN = "https://tryslainte.com";

/** Use the displayed product photo, with a public absolute URL for crawlers. */
export function productShareImage(imageUrl: string | null | undefined): string | undefined {
  if (!imageUrl) return undefined;
  if (!imageUrl.startsWith("https://") && (!imageUrl.startsWith("/") || imageUrl.startsWith("//"))) {
    return undefined;
  }
  try {
    const url = new URL(imageUrl, SITE_ORIGIN);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}