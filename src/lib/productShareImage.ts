import ballymaloePhoto from "@/assets/ballymaloe-mayo.jpg.asset.json";
import ballymaloeSharePhoto from "@/assets/ballymaloe-mayo-share.jpg.asset.json";

const SITE_ORIGIN = "https://tryslainte.ie";

/** Use the displayed product photo, with a public absolute URL for crawlers. */
export function productShareImage(imageUrl: string | null | undefined): string | undefined {
  if (!imageUrl) return undefined;
  if (!imageUrl.startsWith("https://") && (!imageUrl.startsWith("/") || imageUrl.startsWith("//"))) {
    return undefined;
  }
  try {
    const url = new URL(imageUrl, SITE_ORIGIN);
    if (url.href === new URL(ballymaloePhoto.url, SITE_ORIGIN).href) {
      return new URL(ballymaloeSharePhoto.url, SITE_ORIGIN).href;
    }
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}