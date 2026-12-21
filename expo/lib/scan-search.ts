/** Finding an old scan forgives accents, apostrophes, punctuation and a slipped letter. */

/** Lower case, no accents, no apostrophes, everything else that is not a letter or digit a space. */
export function foldSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Edits between two words, stopping once it passes `max`. */
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min((prev[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (prev[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
      row.push(v);
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev = row;
  }
  return prev[b.length] ?? max + 1;
}

/** Two neighbouring letters typed the wrong way round. */
function swapped(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const i = [...a].findIndex((ch, n) => ch !== b[n]);
  return i >= 0 && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

// Short words must match as typed: one slip in "milk" is a different word.
function slips(word: string): number {
  return word.length >= 9 ? 2 : word.length >= 5 ? 1 : 0;
}

/** Every typed word is in the text, as typed or with a small slip against the start of one of its words. */
export function matchesText(text: string, query: string): boolean {
  const hay = foldSearch(text);
  const tokens = hay.split(" ");
  const joined = hay.replace(/ /g, "");
  return foldSearch(query)
    .split(" ")
    .filter(Boolean)
    .every((word) => {
      if (hay.includes(word) || joined.includes(word)) return true;
      const max = slips(word);
      if (max === 0) return false;
      return tokens.some((t) => {
        // A missing or extra letter shifts where the typed part of the word ends.
        for (let len = word.length - max; len <= word.length + max; len++) {
          const start = t.slice(0, len);
          if (swapped(word, start) || distance(word, start, max) <= max) return true;
          if (len >= t.length) break;
        }
        return false;
      });
    });
}
