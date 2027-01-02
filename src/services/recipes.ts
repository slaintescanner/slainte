/** The recipe book's rules, safe for the browser: what counts as the same recipe, and how many a book holds. */

/** A book holds this many recipes. */
export const MAX_RECIPES = 200;

/** Two recipes with the same name, whatever the capitals or spacing, are one recipe in the book. */
export function recipeKey(title: string): string {
  return title.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Whether a new recipe may go in: one already in the book is replaced, so it always fits. */
export function fitsInBook(held: number, alreadyIn: boolean): boolean {
  return alreadyIn || held < MAX_RECIPES;
}
