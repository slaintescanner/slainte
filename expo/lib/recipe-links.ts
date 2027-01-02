/**
 * Recipes by Irish cooks, kept as links. Pure rules for listing and describing them: a card says only
 * what the recipe's own page states, so anything the page leaves out is left out here too.
 */
export type RecipeLink = {
  id: string;
  title: string;
  creator: string | null;
  publisher: string;
  url: string;
  collection: string;
  themes: string[];
  serves: string | null;
  minutes: number | null;
  stated: { kcal: number | null; protein: number | null; carbs: number | null; fat: number | null } | null;
  diets: string[];
  rights: string;
  showFull: boolean;
  addToList: boolean;
  macros: boolean;
  checked: string;
};

export type LinkCollection = { id: string; title: string; note: string; draft: boolean };

/** The ways to narrow the links, in the order they are offered. */
export const LINK_THEMES = [
  { id: "highProtein", label: "High protein" },
  { id: "everyday", label: "Everyday" },
  { id: "budget", label: "Budget" },
  { id: "breakfast", label: "Breakfast" },
  { id: "vegetarian", label: "Vegetarian" },
] as const;

export const linksIn = (links: RecipeLink[], collection: string): RecipeLink[] => links.filter((l) => l.collection === collection);

/** The links with a theme, or all of them with none. A theme no link carries finds nothing. */
export const pickLinks = (links: RecipeLink[], theme: string | null): RecipeLink[] => (theme ? links.filter((l) => l.themes.includes(theme)) : links);

/** A theme from an address, or none when it is not one of ours. */
export const themeOf = (value: string | undefined): string | null => (LINK_THEMES.some((t) => t.id === value) ? (value as string) : null);

function time(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** The facts the page itself states, shortest first. Empty when it states none. */
export function linkFacts(link: Pick<RecipeLink, "minutes" | "stated">): string[] {
  const facts: string[] = [];
  if (link.minutes !== null) facts.push(time(link.minutes));
  if (link.stated?.kcal != null) facts.push(`${link.stated.kcal} kcal`);
  if (link.stated?.protein != null) facts.push(`${link.stated.protein} g protein`);
  return facts;
}

/** Who to credit: the cook and where it was published, or the publisher alone. */
export function linkCredit(link: Pick<RecipeLink, "creator" | "publisher">): string {
  return link.creator ? `By ${link.creator}, on ${link.publisher}` : `By ${link.publisher}`;
}

/** The site a link opens, as people say it: no www. Empty for an address that is not a web page. */
export function linkSite(url: string): string {
  const found = /^https:\/\/([a-z0-9.-]+)\//i.exec(url);
  return found?.[1] ? found[1].replace(/^www\./, "").toLowerCase() : "";
}

// The only sites a link may open. An address anywhere else is not opened at all.
const SITES = ["savourkilkenny.com", "thehappypear.ie", "flahavans.ie", "irishheart.ie", "safefood.net", "bordbia.ie"];

export const canOpenLink = (url: string): boolean => SITES.includes(linkSite(url));

/** Read aloud: the recipe, its credit, the stated facts and that it leaves the app. */
export function linkLabel(link: RecipeLink): string {
  const facts = linkFacts(link);
  return `${link.title}. ${linkCredit(link)}.${facts.length ? ` ${facts.join(", ")}, as the page states.` : ""} Opens ${linkSite(link.url)}`;
}

/** The order links are shown in: those that state their protein first, highest first, then as curated. */
export function byStatedProtein(links: RecipeLink[]): RecipeLink[] {
  return links
    .map((l, i) => ({ l, i }))
    .sort((a, b) => (b.l.stated?.protein ?? -1) - (a.l.stated?.protein ?? -1) || a.i - b.i)
    .map((x) => x.l);
}
