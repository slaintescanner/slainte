/** Where Browse Web goes for what was typed: the address itself, or a web search for the words. */
export function webAddress(typed: string): string | null {
  const text = typed.trim();
  if (!text) return null;
  // Always the secure address: the phone refuses the other kind.
  const full = /^https?:\/\/([^\s/?#]+\.[^\s/?#]+.*)$/i.exec(text);
  if (full && !/\s/.test(text)) return `https://${full[1]}`;
  if (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#]\S*)?$/i.test(text)) return `https://${text}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(text.slice(0, 200))}`;
}

const LABEL_WORDS =
  /\bingredients?\b|\binci\b|per\s*100\s*(?:g|ml)\b|nutrition(?:al)?\s+(?:information|facts|values|info)|\ballergens?\b/i;

/**
 * True for a product page that talks about what is in the product. Only then does Browse Web send
 * anything to Sláinte: any other page, and any product with no label to speak of, stays on the phone.
 */
export function hasLabelTalk(page: { product: boolean; name: string; text: string }): boolean {
  return page.product && page.name.trim().length >= 2 && LABEL_WORDS.test(page.text);
}
