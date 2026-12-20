/**
 * Which of a shop page's product photos are worth reading for a label. Only plain
 * https photo addresses on public hosts are kept; the model's provider fetches them,
 * the server never does. Photos the page says show the label go first, and the
 * first photo, nearly always the front of the pack, goes last.
 */
const PHOTO = /\.(?:jpe?g|png|webp|avif)(?:$|[?#])|\/images?\//i;
const JUNK = /logo|sprite|icon|badge|flag|payment|banner|placeholder|avatar|rating|star/i;
const HINT = /ingredient|nutrition|label|back of|facts|composition|inci/i;

export type ShopImage = { url: string; alt?: string | undefined };

export function labelPhotoUrls(images: ShopImage[], most = 6): string[] {
  const seen = new Set<string>();
  const kept: ShopImage[] = [];
  for (const image of images) {
    let parsed: URL;
    try {
      parsed = new URL(image.url);
    } catch {
      continue;
    }
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== "https:" || parsed.username || parsed.port) continue;
    // A public host name only: never an address, a bare name or a private zone.
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) || /^[\d.]+$/.test(host)) continue;
    if (/(^|\.)(localhost|local|internal|lan|home|test|invalid|arpa)$/.test(host)) continue;
    if (image.url.length > 600 || !PHOTO.test(parsed.pathname) || JUNK.test(parsed.pathname)) continue;
    const key = `${host}${parsed.pathname}`;
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push({ url: parsed.toString(), alt: image.alt });
  }
  const hinted = kept.filter((i) => HINT.test(`${i.alt ?? ""} ${new URL(i.url).pathname}`));
  const plain = kept.filter((i) => !hinted.includes(i));
  const front = plain.length > 1 ? plain.shift() : undefined;
  return [...hinted, ...plain, ...(front ? [front] : [])].slice(0, most).map((i) => i.url);
}
