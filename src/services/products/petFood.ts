/** Explicit pet-feed signals only: Felix sauces and hot dogs are human foods. */
export function isPetFood(input: {
  name?: string | null | undefined;
  brand?: string | null | undefined;
  category?: string | null | undefined;
  categoryTags?: string[] | undefined;
  nutriments?: { categoryTags?: string[] | undefined } | undefined;
}): boolean {
  const text = [input.name, input.category, ...(input.categoryTags ?? []), ...(input.nutriments?.categoryTags ?? [])]
    .filter(Boolean).join(" ").toLowerCase().replace(/[_-]/g, " ");
  const brand = (input.brand ?? "").toLowerCase();
  return /\b(?:pet|dog|cat|kitten|puppy|animal|bird|fish)\s+(?:foods?|feeds?|treats?)\b|\b(?:kibble|petfood|dogfood|catfood|complementary feed|complete pet food)\b/.test(text)
    || /\b(?:whiskas|pedigree|purina|royal canin|james wellbeloved|the farmer's dog|harringtons|lily's kitchen)\b/.test(brand);
}