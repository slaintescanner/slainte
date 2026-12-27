/**
 * Says in plain words why a pack whose label was just photographed still has no score, so the
 * person knows what to photograph next instead of landing back on "Not scored" with no reason.
 * Display only: it reads the same fields the scoring gate reads and never changes a score.
 */
interface Unscored {
  kind: "food" | "care" | "supplement";
  score: number | null;
  ingredients: string | null;
  nutritionPer100: { label: string }[];
}

const NEEDED: [label: string, words: string][] = [
  ["Energy", "calories"],
  ["Saturated fat", "saturated fat"],
  ["Sugars", "sugars"],
  ["Salt", "salt"],
];

function list(words: string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

/** Null when the product is scored, or is a kind that is never scored. */
export function labelGapMessage(product: Unscored): string | null {
  if (product.score !== null || product.kind === "care") return null;
  const hasIngredients = (product.ingredients ?? "").trim().length >= 3;
  if (product.kind === "supplement") {
    return hasIngredients
      ? "The label was saved, but Sláinte could not make out every ingredient on it. Try a closer, sharper photo of the ingredient list."
      : "The ingredient list was not readable in that photo. Take a closer photo of it.";
  }
  const have = new Set(product.nutritionPer100.map((row) => row.label));
  const missing = NEEDED.filter(([label]) => !have.has(label)).map(([, words]) => words);
  if (missing.length === NEEDED.length) {
    return hasIngredients
      ? "The ingredients were saved, but the nutrition table was not readable. Take a closer photo of the per 100 g table."
      : "Neither the ingredients nor the nutrition table were readable. Take a closer photo of the back of the pack.";
  }
  if (missing.length > 0) {
    return `The label was saved, but the ${list(missing)} ${missing.length === 1 ? "figure was" : "figures were"} not readable in the per 100 g table. Take a closer photo of the nutrition table.`;
  }
  if (!hasIngredients) return "The nutrition table was saved, but the ingredient list was not readable. Take a closer photo of the ingredients.";
  return "The label was saved, but it does not give Sláinte enough to score this product yet.";
}
