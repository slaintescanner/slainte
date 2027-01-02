/**
 * Recipes by Irish cooks and Irish bodies, kept as links to the page they were published on.
 * Nothing from those pages is copied here: no ingredient list, no method, no photo. A card shows
 * only who wrote it, where it lives and the facts that page states itself; what a page does not
 * state stays unknown (null) and is never worked out or guessed.
 */

/** Ways to look through the links. `highProtein` needs the source's own word or figure for it. */
export type LinkTheme = "highProtein" | "everyday" | "budget" | "breakfast" | "vegetarian";

/** What may be shown inside Sláinte. Every link starts as `linkOnly`; `approved` needs the author's written yes. */
export type LinkRights = "linkOnly" | "approved";

export type RecipeLink = {
  id: string;
  title: string;
  /** The person credited on the page, when it credits one. */
  creator: string | null;
  /** Who published the page. */
  publisher: string;
  url: string;
  collection: "colman" | "irish";
  themes: LinkTheme[];
  /** "Serves 4", as the page words it. */
  serves: string | null;
  /** Total time the page states, in minutes. */
  minutes: number | null;
  /** Figures for one serving that the page itself prints. Each is null when the page leaves it out. */
  stated: { kcal: number | null; protein: number | null; carbs: number | null; fat: number | null } | null;
  /** Diet words the publisher uses for the recipe. Never worked out from the ingredients. */
  diets: ("vegetarian" | "vegan")[];
  /** The publisher's own high protein label, when it has one and prints no figure. */
  labelledHighProtein: boolean;
  rights: LinkRights;
  /** The day the page was opened and these facts were read, YYYY-MM-DD. */
  checked: string;
};

/** A serving has to state this much protein for a link to count as high protein without the publisher's label. */
export const HIGH_PROTEIN_GRAMS = 30;

type Site = { publisher: string; base: string };
const SK: Site = { publisher: "Savour Kilkenny", base: "https://savourkilkenny.com/recipes/" };
const HP: Site = { publisher: "The Happy Pear", base: "https://thehappypear.ie/plant-based-and-vegan-recipes/" };
const FL: Site = { publisher: "Flahavan's", base: "https://www.flahavans.ie/recipe/" };
const IH: Site = { publisher: "Irish Heart Foundation", base: "https://irishheart.ie/recipes/" };
const SF: Site = { publisher: "safefood", base: "https://www.safefood.net/recipes/" };
const BB: Site = { publisher: "Bord Bia", base: "https://www.bordbia.ie/recipes/" };

type Extra = Partial<Pick<RecipeLink, "creator" | "serves" | "minutes" | "diets" | "labelledHighProtein" | "collection">> & {
  kcal?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
};

const CHECKED = "2027-01-02";

function link(site: Site, path: string, title: string, themes: LinkTheme[], extra: Extra = {}): RecipeLink {
  const { kcal, protein, carbs, fat } = extra;
  const any = [kcal, protein, carbs, fat].some((v) => v !== undefined);
  return {
    id: path.replace(/\/$/, "").split("/").pop() ?? path,
    title,
    creator: extra.creator ?? null,
    publisher: site.publisher,
    url: `${site.base}${path}`,
    collection: extra.collection ?? "irish",
    themes,
    serves: extra.serves ?? null,
    minutes: extra.minutes ?? null,
    stated: any ? { kcal: kcal ?? null, protein: protein ?? null, carbs: carbs ?? null, fat: fat ?? null } : null,
    diets: extra.diets ?? [],
    labelledHighProtein: extra.labelledHighProtein ?? false,
    rights: "linkOnly",
    checked: CHECKED,
  };
}

const VEGAN: Extra["diets"] = ["vegetarian", "vegan"];

export const RECIPE_LINKS: RecipeLink[] = [
  // Colman's Kitchen: the two recipes Savour Kilkenny credits to Colman Power. The page states no times or figures.
  link(SK, "pesto-beef-bean-stir-fry/", "Pesto Beef & Bean Stir-Fry", ["everyday"], { creator: "Colman Power", serves: "Serves 4", collection: "colman" }),
  link(SK, "spiced-mince-tomato-bulgar-bowl/", "Spiced Mince & Tomato Bulgar Bowl", ["everyday"], { creator: "Colman Power", serves: "Serves 4", collection: "colman" }),

  // Savour Kilkenny, the Kilkenny food festival: recipes credited to Irish cooks and sportspeople.
  link(SK, "all-in-one-breakfast/", "All-in-One Breakfast", ["breakfast"], { creator: "David Gillick", serves: "Serves 4" }),
  link(SK, "oat-pancakes/", "Oat pancakes", ["everyday"], { creator: "David Gillick", serves: "Serves 1" }),
  link(SK, "chicken-butternut-squash-bacon-casserole/", "Chicken, butternut squash & bacon casserole", ["everyday"], { creator: "David Gillick", serves: "Serves 4" }),
  link(SK, "burrito-in-a-bowl/", "Burrito in a Bowl", ["everyday"], { creator: "Derval O'Rourke", serves: "Serves 4", minutes: 40 }),
  link(SK, "tomato-bean-soup/", "Tomato & Bean Soup", ["everyday"], { creator: "Derval O'Rourke", serves: "Serves 4" }),
  link(SK, "dinner-turkey-burger-and-sweet-potato-wedges/", "Turkey Burger and Sweet Potato Wedges", ["everyday"], { creator: "Kathryn Thomas", serves: "Serves 4" }),
  link(SK, "lunch-coconut-and-butterbean-soup/", "Coconut and Butterbean Soup", ["everyday"], { creator: "Kathryn Thomas", serves: "Serves 4" }),
  link(SK, "grilled-citrus-chicken/", "Grilled Citrus Chicken", ["everyday"], { creator: "Sinead Delahunty", serves: "Serves 4" }),
  link(SK, "kale-pumpkin-quinoa-salad/", "Kale, Pumpkin & Quinoa Salad", ["everyday"], { creator: "Sinead Delahunty", serves: "Serves 4" }),
  link(SK, "courgette-chickpea-and-pea-soup/", "Courgette, Chickpea and Pea Soup", ["everyday"], { creator: "Roz Purcell", serves: "Serves 4" }),
  link(SK, "stuffed-sweet-potato-with-bean-chilli-and-lemon-yogurt/", "Stuffed Sweet Potato with Bean Chilli and Lemon Yogurt", ["everyday"], { creator: "Sophie Morris", serves: "Serves 4" }),
  link(SK, "roasted-cod-with-cherry-tomatoes-basil-mozzarella/", "Roasted cod with cherry tomatoes, basil & mozzarella", ["everyday"], { creator: "Neven Maguire", serves: "Serves 4" }),
  link(SK, "sweet-potato-based-quiche/", "Sweet Potato Based Quiche", ["everyday"], { creator: "Nathalie Lennon", serves: "Serves 6" }),
  link(SK, "wholesome-wholemeal-pancakes/", "Wholesome Wholemeal Pancakes", ["everyday"], { creator: "Orla Drumgoole, Irish Mammy Cooks", serves: "Serves 3 to 4" }),

  // The Happy Pear, Greystones: public recipe pages only. The whole site is plant based.
  link(HP, "8-mins-high-protein-red-pepper-pasta/", "8 Mins High Protein Red Pepper Pasta", ["highProtein", "vegetarian"], { serves: "Serves 2", minutes: 8, protein: 40, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "high-protein-nourish-bowl-with-spiced-lentils-golden-quinoa/", "High Protein Nourish Bowl with Spiced Lentils & Golden Quinoa", ["highProtein", "vegetarian"], { serves: "Serves 3", minutes: 40, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "high-protein-bean-salad/", "High Protein Bean Salad", ["highProtein", "vegetarian"], { serves: "Serves 6", minutes: 15, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "high-protein-broccoli-white-bean-soup/", "High Protein Broccoli & White Bean Soup", ["highProtein", "vegetarian"], { serves: "Serves 4", minutes: 50, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "high-protein-longevity-three-bean-stew/", "High-Protein Longevity Three Bean Stew", ["highProtein", "vegetarian"], { serves: "Serves 4", minutes: 35, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "high-protein-spaghetti-bolognese-in-15-mins/", "High Protein Spaghetti Bolognese in 15 mins", ["highProtein", "vegetarian"], { serves: "Serves 4", minutes: 15, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "10-minute-high-protein-chickpea-edamame-curry/", "10-Minute High-Protein Chickpea & Edamame Curry", ["highProtein", "vegetarian"], { serves: "Serves 4", minutes: 10, diets: VEGAN, labelledHighProtein: true }),
  link(HP, "creamy-spinach-dal-in-10-minutes/", "Creamy Spinach Dal in 10 Minutes", ["everyday", "vegetarian"], { serves: "Serves 4", minutes: 10, diets: VEGAN }),

  // Flahavan's, Kilmacthomas: oat recipes, several credited to Irish cooks. Diet and protein words are Flahavan's own categories.
  link(FL, "oaty-protein-snack-pot-by-daniel-davey/", "Oaty Protein Snack Pot", ["breakfast", "highProtein", "vegetarian"], { creator: "Daniel Davey", serves: "Serves 1", minutes: 5, diets: ["vegetarian"], labelledHighProtein: true }),
  link(FL, "oat-pancakes-by-roz-purcell/", "Oat Pancakes", ["breakfast", "highProtein", "vegetarian"], { creator: "Roz Purcell", serves: "Serves 1", minutes: 10, diets: ["vegetarian"], labelledHighProtein: true }),
  link(FL, "tropical-overnight-oats-by-karl-henry/", "Tropical Overnight Oats", ["breakfast", "vegetarian"], { creator: "Karl Henry", serves: "Serves 3", diets: ["vegetarian"] }),
  link(FL, "ham-cheddar-muffins-by-lili-forberg/", "Ham & Cheddar Muffins", ["breakfast", "highProtein"], { creator: "Lili Forberg", serves: "Serves 12", minutes: 25, labelledHighProtein: true }),
  link(FL, "mary-flahavans-porridge-bread/", "Mary Flahavan's Porridge Bread", ["breakfast", "highProtein", "vegetarian"], { creator: "Mary Flahavan", serves: "Makes 1 loaf", minutes: 60, diets: ["vegetarian"], labelledHighProtein: true }),
  link(FL, "apple-pecan-porridge-by-donal-skehan/", "Apple & Pecan Porridge", ["breakfast", "vegetarian"], { creator: "Donal Skehan", serves: "Serves 2", minutes: 10, diets: ["vegetarian"] }),

  // Irish Heart Foundation: each page prints figures for one portion.
  link(IH, "high-protein-creamy-lemon-chicken-with-baby-potatoes/", "High Protein Creamy Lemon Chicken with Baby Potatoes", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 35, kcal: 435, protein: 47, carbs: 44, fat: 7.3, labelledHighProtein: true }),
  link(IH, "baked-garlic-and-herb-salmon-with-mixed-vegetables/", "Baked Garlic and Herb Salmon with Mixed Vegetables", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 45, kcal: 518, protein: 31, carbs: 49, fat: 19 }),
  link(IH, "happy-heart-dal/", "Happy Heart Dal", ["everyday"], { serves: "Serves 5", minutes: 40, kcal: 405, protein: 23, carbs: 63, fat: 6.7 }),
  link(IH, "15-minute-satay-stir-fry/", "15 Minute Satay Stir-Fry", ["everyday"], { serves: "Serves 4", minutes: 15, kcal: 243, protein: 11, carbs: 27, fat: 13 }),
  link(IH, "lentil-mushroom-and-double-potato-bake/", "Lentil, Mushroom and Double Potato Bake", ["everyday"], { serves: "Serves 6", minutes: 90, kcal: 472, protein: 16, carbs: 47, fat: 19 }),

  // safefood, the all-island food safety body: pages print energy and fat for one portion, not protein.
  // Budget here means the page is marked low cost or comes from its 101 Square Meals budget cookbook.
  link(SF, "dinner/teriyaki-salmon", "Teriyaki salmon", ["everyday"], { serves: "Serves 6", minutes: 15, kcal: 221, fat: 15 }),
  link(SF, "lunch/warm-chicken-noodle-salad", "Warm chicken noodle salad", ["everyday", "budget"], { serves: "Serves 2", minutes: 20, kcal: 408, fat: 18 }),
  link(SF, "dinner/beef-chilli-con-carne", "Beef chilli con carne", ["everyday", "budget"], { serves: "Serves 6", minutes: 55 }),
  link(SF, "dinner/hot-pot", "Hot pot", ["everyday", "budget"], { serves: "Serves 4", minutes: 45, kcal: 327, fat: 6.8 }),
  link(SF, "dinner/beef-stroganoff", "Beef stroganoff", ["everyday", "budget"], { serves: "Serves 2", minutes: 30 }),
  link(SF, "dinner/pasta-with-salmon-and-peas", "Pasta with salmon and peas", ["everyday"], { serves: "Serves 4", minutes: 20, kcal: 646, fat: 24 }),
  link(SF, "dinner/chicken-burrito", "Chicken burrito", ["everyday"], { serves: "Serves 4", minutes: 30, kcal: 673, fat: 19 }),

  // Bord Bia, the Irish Food Board: each page prints figures for one serving.
  link(BB, "chicken-recipes/spicy-chicken-pasta/", "Spicy Chicken Pasta", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 30, kcal: 552, protein: 52, carbs: 64, fat: 12 }),
  link(BB, "chicken-recipes/warm-cajun-chicken-bowl-with-rice-and-avocado-dressing/", "Warm Cajun Chicken Bowl with Rice and Avocado Dressing", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 30, kcal: 541, protein: 45, carbs: 45, fat: 22 }),
  link(BB, "chicken-recipes/chicken-fillets-with-tomato-sauce-and-chickpeas/", "Chicken Fillets with Tomato Sauce and Chickpeas", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 45, kcal: 610, protein: 49, carbs: 62, fat: 16 }),
  link(BB, "beef-recipes/beef-stir-fry-with-broccoli/", "Beef Stir-fry with Broccoli", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 15, kcal: 573, protein: 39, carbs: 61, fat: 16 }),
  link(BB, "fish-recipes/baked-haddock-with-spinach-and-chickpeas/", "Baked Haddock with Spinach and Chickpeas", ["highProtein", "everyday"], { serves: "Serves 4", minutes: 60, kcal: 770, protein: 44, carbs: 123 }),
  link(BB, "pork-recipes/pork-stir-fry-with-mushrooms-chilli-and-mange-tout/", "Pork Stir-Fry with Mushrooms, Chilli and Mange-tout", ["highProtein", "everyday"], { serves: "Serves 4", kcal: 325, protein: 41, carbs: 7 }),
];

/** Whether a link may be called high protein: the page's own figure, or the publisher's own label. */
export function backsHighProtein(l: Pick<RecipeLink, "stated" | "labelledHighProtein">): boolean {
  return l.labelledHighProtein || (l.stated?.protein ?? 0) >= HIGH_PROTEIN_GRAMS;
}

/**
 * The collections as an app names them. Colman's Kitchen is shown to members (owner, 2 Jan 2027): it credits the author and the
 * festival that published his recipes, and claims nothing about a partnership.
 */
export const LINK_COLLECTIONS = [
  {
    id: "colman",
    title: "Colman's Kitchen",
    note: "Recipes by Colman Power, as published by Savour Kilkenny. Each one opens on the festival's own page.",
    draft: false,
  },
  {
    id: "irish",
    title: "From Irish kitchens",
    note: "Recipes by Irish cooks and Irish food bodies. Each one opens on the page it was published on.",
    draft: false,
  },
] as const;

/** What a person may do with a link inside Sláinte. Lists and macros need the full recipe, which needs the author's yes. */
export function linkAbilities(l: Pick<RecipeLink, "rights">) {
  const full = l.rights === "approved";
  return { showFull: full, addToList: full, macros: full };
}

export const recipeLinks = (): RecipeLink[] => RECIPE_LINKS;

/**
 * What one person is sent: a draft collection, and the links inside it, go to the owner only,
 * so a creator section is never shown to members before it is agreed.
 */
export function linksFor(isAdmin: boolean) {
  const collections = LINK_COLLECTIONS.filter((c) => isAdmin || !c.draft);
  const open = new Set<string>(collections.map((c) => c.id));
  return { collections, links: RECIPE_LINKS.filter((l) => open.has(l.collection)) };
}
