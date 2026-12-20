/**
 * The heading for a product scored straight from a shop page. Shops, marketplaces above all,
 * pack the name with pack sizes, claims and search words; the heading keeps only what the
 * product is called. Display only: scoring and matching still read the full name.
 */
const MAX = 48;
const CONNECTOR = /^(&|and|\+|with|for|in|of|the|to|,)$/i;
const SIZE =
  /\s+(?:\d+\s?x\s?)?\d+(?:[.,]\d+)?\s?(?:kg|g|ml|cl|l|ltr|litres?|oz|lb|pack|pk|pcs|pieces?|count|ct|tablets?|capsules?|sheets?|wipes?)\b.*$/i;

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export function shopTitle(name: string, brand?: string | null): string {
  const full = name.replace(/\s+/g, " ").trim();
  let title = full;
  const cut = (pattern: RegExp, least: number) => {
    const found = pattern.exec(title);
    if (found && wordCount(title.slice(0, found.index)) >= least) title = title.slice(0, found.index);
  };
  // Everything after the first bracket, bar, dash or comma is pack detail or sales talk.
  cut(/[([]/, 2);
  title = title.replace(/\([^)]*\)|\[[^\]]*\]/g, " ");
  cut(/\s[|\u2013\u2014-]\s/, 2);
  cut(/,\s/, 2);
  cut(SIZE, 2);
  title = title.replace(/\s+/g, " ").trim();

  // The brand has its own line under the heading.
  const maker = (brand ?? "").trim();
  if (maker && title.toLowerCase().startsWith(maker.toLowerCase())) {
    const rest = title.slice(maker.length);
    if (/^[\s\-:,]/.test(rest) && wordCount(rest.replace(/^[\s\-:,]+/, "")) >= 2)
      title = rest.replace(/^[\s\-:,]+/, "");
  }

  if (title.length > MAX) {
    cut(/\s(?:with|for)\s/i, 3);
    if (title.length > MAX) {
      const short = title.slice(0, MAX);
      const space = short.lastIndexOf(" ");
      title = space > 12 ? short.slice(0, space) : short;
    }
  }
  const parts = title.split(" ");
  while (parts.length > 1 && CONNECTOR.test(parts[parts.length - 1] ?? "")) parts.pop();
  title = parts.join(" ").replace(/[,;:\s]+$/, "");
  return title.length >= 2 ? title : full;
}
