/** A name stored all in lower case reads as unfinished: give each word its capital. Mixed case is left as the pack wrote it. */
export function tidyName(name: string): string {
  if (/[A-Z\u00C0-\u00DE]/.test(name)) return name;
  return name.replace(/(^|[\s(\-/&])(\p{Ll})/gu, (_, lead: string, ch: string) => lead + ch.toUpperCase());
}
