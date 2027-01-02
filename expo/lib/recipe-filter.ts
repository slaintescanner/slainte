/** What the Recipes screen shows and how it narrows it down. Pure, so it runs on the phone with nothing sent anywhere. */
import type { ListRecipeLibraryOutput, ListRecipesOutput } from "./api.gen";

export type LibraryRecipe = ListRecipeLibraryOutput["recipes"][number];
type KeptRecipe = ListRecipesOutput["recipes"][number];

/**
 * One recipe on the screen: from the library, or kept from the Agent. Null means nobody has worked it
 * out, which is the case for diets, meals and allergens of an Agent recipe, and it never counts as a yes.
 */
export type RecipeEntry = {
  id: string;
  title: string;
  description: string | null;
  minutes: number;
  servings: number;
  ingredients: { name: string; quantity: number | null; unit: string }[];
  steps: string[];
  perServing: { kcal: number; protein: number; carbs: number; fat: number };
  source: { name: string; url: string } | null;
  meals: string[] | null;
  diets: string[] | null;
  contains: string[] | null;
  check: string[] | null;
  notes: string[];
  irish: boolean | null;
  photo: string | null;
  added: string;
  /** From the library rather than the Agent. */
  library: boolean;
  /** The id of the copy in the recipe book, when it is kept. */
  keptId: string | null;
};

export type Sort = "newest" | "time" | "kcal" | "protein";

export type Filters = {
  text: string;
  sort: Sort;
  meals: string[];
  diets: string[];
  /** Keys of AVOID. */
  avoid: string[];
  /** Keys of KCAL. */
  kcal: string[];
  maxMinutes: number | null;
  minProtein: number | null;
  irish: boolean;
  saved: boolean;
};

export const NO_FILTERS: Filters = { text: "", sort: "newest", meals: [], diets: [], avoid: [], kcal: [], maxMinutes: null, minProtein: null, irish: false, saved: false };

export const SORTS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "time", label: "Quickest" },
  { id: "kcal", label: "Fewest calories" },
  { id: "protein", label: "Most protein" },
];

export const MEALS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snack", label: "Snack" },
  { id: "dessert", label: "Dessert" },
  { id: "drinks", label: "Drinks" },
] as const;

export const DIETS = [
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "pescatarian", label: "Pescatarian" },
  { id: "porkFree", label: "Pork free" },
  { id: "keto", label: "Keto" },
] as const;

/** The EU's 14 allergens as choices to leave out, with wheat on its own beside all gluten cereals. */
export const AVOID: { id: string; label: string; covers: string[] }[] = [
  { id: "gluten", label: "Gluten (wheat, rye, barley, oats)", covers: ["wheat", "rye", "barley", "oats"] },
  { id: "wheat", label: "Wheat", covers: ["wheat"] },
  { id: "milk", label: "Milk", covers: ["milk"] },
  { id: "eggs", label: "Eggs", covers: ["eggs"] },
  { id: "nuts", label: "Nuts", covers: ["nuts"] },
  { id: "peanuts", label: "Peanuts", covers: ["peanuts"] },
  { id: "sesame", label: "Sesame", covers: ["sesame"] },
  { id: "soybeans", label: "Soya", covers: ["soybeans"] },
  { id: "fish", label: "Fish", covers: ["fish"] },
  { id: "crustaceans", label: "Crustaceans", covers: ["crustaceans"] },
  { id: "molluscs", label: "Molluscs", covers: ["molluscs"] },
  { id: "celery", label: "Celery", covers: ["celery"] },
  { id: "mustard", label: "Mustard", covers: ["mustard"] },
  { id: "sulphites", label: "Sulphites", covers: ["sulphites"] },
  { id: "lupin", label: "Lupin", covers: ["lupin"] },
];

const ALLERGEN_WORDS: Record<string, string> = {
  wheat: "wheat (gluten)", rye: "rye (gluten)", barley: "barley (gluten)", oats: "oats (gluten)",
  crustaceans: "crustaceans", eggs: "eggs", fish: "fish", peanuts: "peanuts", soybeans: "soya", milk: "milk",
  nuts: "nuts", celery: "celery", mustard: "mustard", sesame: "sesame", sulphites: "sulphites", lupin: "lupin", molluscs: "molluscs",
};

/** Allergens as words: "Milk, wheat (gluten)". One the app does not know yet still shows by its own name. */
export function allergenLine(keys: string[]): string {
  const line = keys.map((k) => ALLERGEN_WORDS[k] ?? k).join(", ");
  return line.charAt(0).toUpperCase() + line.slice(1);
}

export const KCAL: { id: string; label: string; from: number; below: number }[] = [
  { id: "0", label: "Under 300", from: 0, below: 300 },
  { id: "300", label: "300 to 499", from: 300, below: 500 },
  { id: "500", label: "500 to 699", from: 500, below: 700 },
  { id: "700", label: "700 and over", from: 700, below: Infinity },
];

export const TIMES = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 60, label: "1 hour" },
  { value: 120, label: "2 hours" },
  { value: 180, label: "3 hours" },
] as const;

export const PROTEINS = [10, 20, 30, 40] as const;

/** The library and the recipe book as one list: a kept library recipe is the library's own, marked as kept. */
export function recipeEntries(library: LibraryRecipe[], book: KeptRecipe[]): RecipeEntry[] {
  const bySource = new Map(book.flatMap((k) => (k.source ? [[k.source.url, k] as const] : [])));
  const own = new Set(library.map((r) => r.source.url));
  return [
    ...library.map((r): RecipeEntry => ({ ...r, library: true, keptId: bySource.get(r.source.url)?.id ?? null })),
    ...book
      .filter((k) => !k.source || !own.has(k.source.url))
      .map((k): RecipeEntry => ({
        id: k.id, title: k.title, minutes: k.minutes, servings: k.servings, ingredients: k.ingredients, steps: k.steps, perServing: k.perServing, source: k.source,
        description: null, meals: null, diets: null, contains: null, check: null, notes: [], irish: null, photo: null, added: k.savedAt, library: false, keptId: k.id,
      })),
  ];
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Every word typed has to be somewhere in the title, the ingredients or the description. */
function found(r: RecipeEntry, text: string): boolean {
  const words = plain(text).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = plain([r.title, r.description ?? "", ...r.ingredients.map((i) => i.name)].join(" "));
  return words.every((w) => hay.includes(w));
}

/** An allergen is avoided only when the recipe has an allergen record and it is in neither list. */
function avoids(r: RecipeEntry, id: string): boolean {
  const { contains, check } = r;
  if (!contains || !check) return false;
  return (AVOID.find((a) => a.id === id)?.covers ?? [id]).every((a) => !contains.includes(a) && !check.includes(a));
}

/** Whether a recipe passes every filter that is set. Something unknown never passes. */
export function matches(r: RecipeEntry, f: Filters): boolean {
  const kcal = r.perServing.kcal;
  return (
    found(r, f.text) &&
    (!f.saved || r.keptId !== null) &&
    (!f.irish || r.irish === true) &&
    (f.meals.length === 0 || f.meals.some((m) => r.meals?.includes(m))) &&
    f.diets.every((d) => r.diets?.includes(d) === true) &&
    f.avoid.every((a) => avoids(r, a)) &&
    (f.kcal.length === 0 || (kcal > 0 && KCAL.some((k) => f.kcal.includes(k.id) && kcal >= k.from && kcal < k.below))) &&
    (f.maxMinutes === null || (r.minutes > 0 && r.minutes <= f.maxMinutes)) &&
    // With no energy figure the recipe was never worked out, so its protein is not known either.
    (f.minProtein === null || (kcal > 0 && r.perServing.protein >= f.minProtein))
  );
}

/** The recipes that pass, in the order asked for. Recipes with no figures go last when sorting by one. */
export function pick(all: RecipeEntry[], f: Filters): RecipeEntry[] {
  const known = (r: RecipeEntry, n: number) => (r.perServing.kcal > 0 ? n : Infinity);
  const order: Record<Sort, (a: RecipeEntry, b: RecipeEntry) => number> = {
    newest: (a, b) => b.added.slice(0, 10).localeCompare(a.added.slice(0, 10)),
    time: (a, b) => a.minutes - b.minutes,
    kcal: (a, b) => cmp(known(a, a.perServing.kcal), known(b, b.perServing.kcal)),
    protein: (a, b) => cmp(known(a, -a.perServing.protein), known(b, -b.perServing.protein)),
  };
  return all.filter((r) => matches(r, f)).sort(order[f.sort]);
}
// Two unknowns are Infinity each, which subtraction turns into NaN.
const cmp = (a: number, b: number) => (a === b ? 0 : a < b ? -1 : 1);

/** How many choices are set in the filter sheet, for the badge on its button. Search words and order are not filters. */
export function filterCount(f: Filters): number {
  return f.meals.length + f.diets.length + f.avoid.length + f.kcal.length + (f.maxMinutes === null ? 0 : 1) + (f.minProtein === null ? 0 : 1) + (f.irish ? 1 : 0) + (f.saved ? 1 : 0);
}

/** The rows on the Recipes screen. Each one is a filter, so its count and its View all always agree. */
export const RAILS: { id: string; title: string; filters: Partial<Filters> }[] = [
  { id: "quick", title: "In 30 minutes", filters: { maxMinutes: 30, sort: "time" } },
  { id: "protein", title: "High protein", filters: { minProtein: 30, sort: "protein" } },
  { id: "irish", title: "Irish favourites", filters: { irish: true } },
  { id: "lunch", title: "Lunch", filters: { meals: ["lunch"] } },
  { id: "dinner", title: "Dinner", filters: { meals: ["dinner"] } },
  { id: "breakfast", title: "Breakfast", filters: { meals: ["breakfast"] } },
  { id: "saved", title: "Saved", filters: { saved: true } },
];

/**
 * What a row shows first: recipes with a picture before those without, starting somewhere new each day so the
 * rows do not all open on the same dish. A row that is in order of something keeps that order.
 */
export function railRecipes(found: RecipeEntry[], index: number, sort: Sort, now: Date, count = 8): RecipeEntry[] {
  const first = [...found.filter((r) => r.photo), ...found.filter((r) => !r.photo)];
  if (sort !== "newest" || first.length === 0) return first.slice(0, count);
  const start = (now.getDate() + index * 3) % first.length;
  return [...first.slice(start), ...first.slice(0, start)].slice(0, count);
}

/** Popular searches, by the same rule. */
export const SEARCHES = [
  { id: "vegetarian", label: "Vegetarian", filters: { diets: ["vegetarian"] } },
  { id: "vegan", label: "Vegan", filters: { diets: ["vegan"] } },
  { id: "pescatarian", label: "Pescatarian", filters: { diets: ["pescatarian"] } },
  { id: "pork-free", label: "Pork free", filters: { diets: ["porkFree"] } },
  { id: "keto", label: "Keto", filters: { diets: ["keto"] } },
  { id: "desserts", label: "Desserts", filters: { meals: ["dessert"] } },
] as const satisfies readonly { id: string; label: string; filters: Partial<Filters> }[];

/** The filters a link to the results names, such as "irish" or "vegan"; none when it names nothing known. */
export function presetFilters(id: string | undefined): Filters {
  const named = [...RAILS, ...SEARCHES].find((p) => p.id === id)?.filters ?? (MEALS.some((m) => m.id === id) && id ? { meals: [id] } : {});
  return { ...NO_FILTERS, ...ownCopy(named) };
}
// Each screen gets its own arrays, so changing one never changes the preset.
function ownCopy(f: Partial<Filters>): Partial<Filters> {
  return { ...f, ...(f.meals ? { meals: [...f.meals] } : {}), ...(f.diets ? { diets: [...f.diets] } : {}) };
}

/** One library recipe a day, the same one all day, moving through the whole list before it repeats. */
export function recipeOfDay(all: RecipeEntry[], now: Date): RecipeEntry | null {
  const own = all.filter((r) => r.library);
  if (own.length === 0) return null;
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  return own[day % own.length] ?? null;
}

/**
 * What to send when a library recipe is kept. The book holds one recipe per name, so when the person already
 * keeps a different recipe under this name, the library's goes in beside it instead of replacing it.
 */
export function toKeep(r: RecipeEntry, book: KeptRecipe[]) {
  const same = (t: string) => t.toLowerCase().replace(/\s+/g, " ").trim();
  const taken = book.some((k) => same(k.title) === same(r.title) && k.source?.url !== r.source?.url);
  return { title: taken ? `${r.title.slice(0, 70)} (Sláinte)` : r.title, minutes: r.minutes, servings: r.servings, ingredients: r.ingredients, steps: r.steps, perServing: r.perServing, source: r.source };
}

/** A time as people say it: "35 min", "2 h", "1 h 20 min". */
export function timeText(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
}
