/**
 * Where a search result belongs: lower comes first. A product whose brand is what was typed leads,
 * then names that start with it, and within each group products with a score come before those without.
 */
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function searchRank(card: { name: string; brand: string | null; score: number | null }, query: string): number {
  const q = plain(query);
  const words = q.split(" ").filter((w) => w.length >= 3);
  const brand = plain(card.brand ?? "");
  const name = plain(card.name);
  const group =
    brand !== "" && (brand === q || words.includes(brand) || q.startsWith(`${brand} `))
      ? 0
      : name.startsWith(q) || (brand !== "" && brand.startsWith(q))
        ? 1
        : 2;
  return group * 2 + (card.score === null ? 1 : 0);
}
