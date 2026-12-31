/** A name stored all in lower case reads as unfinished, and one all in capitals reads as shouting: give each word its capital. Mixed case is left as the pack wrote it. */
export function tidyName(name: string): string {
  // A name shouted in capitals is brought down to the same shape.
  const shouted = !/\p{Ll}/u.test(name) && /\p{Lu}{4}/u.test(name);
  if (!shouted && /[A-Z\u00C0-\u00DE]/.test(name)) return name;
  return (shouted ? name.toLowerCase() : name).replace(/(^|[\s(\-/&])(\p{Ll})/gu, (_, lead: string, ch: string) => lead + ch.toUpperCase());
}
