/**
 * Turns the library's own recipes into what an app shows. Every figure, allergen and diet is worked
 * out here from the ingredient lines, so none can be typed in wrong or claimed without a record.
 */
import { type Allergen, ALLERGENS, type Food, type FoodKind, FOODS } from "./foods";
import { type Meal, type RecipeSource, RECIPES } from "./recipes";

export type Diet = "vegetarian" | "vegan" | "pescatarian" | "porkFree" | "keto";

/** The site address a saved copy carries as its source, which is also how the copy finds its recipe again. */
export const RECIPE_SOURCE_NAME = "Sláinte recipes";
export const recipeUrl = (id: string) => `https://tryslainte.ie/#recipe-${id}`;

/** Where the ingredient figures come from, as the licence asks it to be said. */
export const FIGURES_FROM = {
  name: "McCance and Widdowson's Composition of Foods Integrated Dataset 2021",
  url: "https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid",
  licence: "Open Government Licence v3.0",
} as const;

export type LibraryRecipe = {
  id: string;
  title: string;
  description: string;
  minutes: number;
  servings: number;
  ingredients: { name: string; quantity: number | null; unit: string }[];
  steps: string[];
  perServing: { kcal: number; protein: number; carbs: number; fat: number };
  meals: Meal[];
  diets: Diet[];
  /** Allergens the ingredients are, and allergens some packs of them carry. */
  contains: Allergen[];
  check: Allergen[];
  notes: string[];
  irish: boolean;
  added: string;
  source: { name: string; url: string };
};

const food = (id: RecipeSource["lines"][number][0]): Food => FOODS[id];

/** Energy and macros for one serving, summed from the edible weights. */
export function perServing(recipe: Pick<RecipeSource, "lines" | "servings">) {
  const sum = [0, 0, 0, 0];
  for (const [id, , , , grams] of recipe.lines) food(id).per100?.forEach((per, i) => (sum[i] = (sum[i] ?? 0) + (per * grams) / 100));
  const each = (i: number) => Math.round((sum[i] ?? 0) / recipe.servings);
  return { kcal: each(0), protein: each(1), carbs: each(2), fat: each(3) };
}

/** What a recipe contains, and apart from that what its packs may carry. Nothing is in both lists. */
export function allergensOf(recipe: Pick<RecipeSource, "lines">) {
  const has = (key: "contains" | "check") => new Set(recipe.lines.flatMap(([id]) => [...food(id)[key]]));
  const contains = has("contains");
  const check = has("check");
  return { contains: ALLERGENS.filter((a) => contains.has(a)), check: ALLERGENS.filter((a) => check.has(a) && !contains.has(a)) };
}

/** Keto here means at most this many grams of carbohydrate a serving, with at least half the energy from fat. */
export const KETO_CARBS = 10;

export function dietsOf(recipe: Pick<RecipeSource, "lines" | "servings">): Diet[] {
  const kinds = new Set<FoodKind>(recipe.lines.map(([id]) => food(id).kind));
  const none = (...of: FoodKind[]) => of.every((k) => !kinds.has(k));
  const { kcal, carbs, fat } = perServing(recipe);
  const diets: Diet[] = [];
  if (none("fish", "shellfish", "meat", "pork")) diets.push("vegetarian");
  if ([...kinds].every((k) => k === "plant")) diets.push("vegan");
  if (none("meat", "pork")) diets.push("pescatarian");
  if (none("pork")) diets.push("porkFree");
  if (carbs <= KETO_CARBS && fat * 9 >= kcal / 2) diets.push("keto");
  return diets;
}

export function libraryRecipe(r: RecipeSource): LibraryRecipe {
  const diets = dietsOf(r);
  const cheese = r.lines.some(([id]) => food(id).kind === "cheese");
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    minutes: r.minutes,
    servings: r.servings,
    ingredients: r.lines.map(([, name, quantity, unit]) => ({ name, quantity, unit })),
    steps: [...r.steps],
    perServing: perServing(r),
    meals: [...r.meals],
    diets,
    ...allergensOf(r),
    notes: cheese && diets.includes("vegetarian") ? ["Some cheese is made with animal rennet. For a vegetarian meal, pick one marked suitable for vegetarians."] : [],
    irish: r.irish,
    added: r.added,
    source: { name: RECIPE_SOURCE_NAME, url: recipeUrl(r.id) },
  };
}

export const libraryRecipes = (): LibraryRecipe[] => RECIPES.map(libraryRecipe);

/** The recipe library is on the owner's account first. This one line opens it to every member. */
export function mayBrowseRecipes(m: { isMember: boolean; isAdmin: boolean }): boolean {
  return m.isMember && m.isAdmin;
}
